import React, { useRef, useEffect, useImperativeHandle, forwardRef, useCallback } from 'react';
import type { CanvasRef, DrawStroke, DrawingTool, ShapeKind, StrokeBatch } from '../network/types';
import { validateSafeImageDataUrl } from '../utils/validation';

interface GameCanvasProps {
    color?: string;
    brushSize?: number;
    tool?: DrawingTool;
    isAdmin?: boolean;
    onStroke?: (stroke: DrawStroke) => void;
    onStrokeBatch?: (batch: StrokeBatch) => void;
    onStrokeStart?: () => void;
    onPickColor?: (hex: string) => void;
    onUnmountSnapshot?: (dataUrl: string) => void;
    onReady?: () => void;
}

// Internal fixed resolution for coordinate synchronization
const INTERNAL_WIDTH = 1200;
const INTERNAL_HEIGHT = 1200;
const MAX_HISTORY_STEPS = 12;

const isShapeTool = (tool: DrawingTool): tool is ShapeKind =>
    tool === 'line' || tool === 'circle' || tool === 'rect' || tool === 'triangle';

const GameCanvas = forwardRef<CanvasRef, GameCanvasProps>(({
    color = '#000000',
    brushSize = 5,
    tool = 'brush',
    isAdmin = false,
    onStroke,
    onStrokeBatch,
    onStrokeStart,
    onPickColor,
    onUnmountSnapshot,
    onReady
}, ref) => {
    const isEraser = tool === 'eraser';
    const isFillMode = tool === 'fill';
    const isEyedropper = tool === 'eyedropper';
    const shapeMode = isShapeTool(tool);

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const offscreenRef = useRef<HTMLCanvasElement | null>(null);
    const isDrawingRef = useRef(false);
    const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
    const offCtxRef = useRef<CanvasRenderingContext2D | null>(null);
    const lastPos = useRef<{ x: number; y: number } | null>(null);
    const shapeStartRef = useRef<{ x: number; y: number } | null>(null);
    const shapeCurrentRef = useRef<{ x: number; y: number } | null>(null);
    const strokeBatchRef = useRef<DrawStroke[]>([]);
    const lastBatchTimeRef = useRef<number>(0);
    const historyRef = useRef<ImageData[]>([]);
    const redoRef = useRef<ImageData[]>([]);
    const canvasRectRef = useRef<DOMRect | null>(null);
    const syncRafRef = useRef<number | null>(null);
    const cursorRef = useRef<HTMLDivElement>(null);
    const hasInkRef = useRef(false);
    const onUnmountSnapshotRef = useRef(onUnmountSnapshot);
    const onReadyRef = useRef(onReady);

    useEffect(() => {
        onUnmountSnapshotRef.current = onUnmountSnapshot;
    }, [onUnmountSnapshot]);

    useEffect(() => {
        onReadyRef.current = onReady;
    }, [onReady]);

    // Initialize Offscreen Canvas
    useEffect(() => {
        const offscreen = document.createElement('canvas');
        offscreen.width = INTERNAL_WIDTH;
        offscreen.height = INTERNAL_HEIGHT;
        const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
        if (offCtx) {
            offCtx.fillStyle = '#ffffff';
            offCtx.fillRect(0, 0, INTERNAL_WIDTH, INTERNAL_HEIGHT);
            offCtx.lineCap = 'round';
            offCtx.lineJoin = 'round';
            offCtxRef.current = offCtx;
        }
        offscreenRef.current = offscreen;
        hasInkRef.current = false;

        return () => {
            if (hasInkRef.current && onUnmountSnapshotRef.current) {
                try {
                    const dataUrl = offscreen.toDataURL('image/png');
                    if (dataUrl) onUnmountSnapshotRef.current(dataUrl);
                } catch {
                    // Ignore canvas export failures during teardown
                }
            }
        };
    }, []);

    // Handle Visible Canvas Resize and DPR
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (ctx) ctxRef.current = ctx;

        const resizeObserver = new ResizeObserver(() => {
            const dpr = window.devicePixelRatio || 1;
            const rect = canvas.getBoundingClientRect();
            canvasRectRef.current = rect;

            canvas.width = rect.width * dpr;
            canvas.height = rect.height * dpr;

            if (ctx) {
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                if (offscreenRef.current) {
                    ctx.drawImage(offscreenRef.current, 0, 0, rect.width, rect.height);
                }
            }
        });

        resizeObserver.observe(canvas);
        return () => {
            resizeObserver.disconnect();
            if (syncRafRef.current !== null) {
                cancelAnimationFrame(syncRafRef.current);
                syncRafRef.current = null;
            }
        };
    }, []);

    useEffect(() => {
        onReadyRef.current?.();
    }, []);

    // Sync context styles
    useEffect(() => {
        const offCtx = offCtxRef.current;
        if (offCtx) {
            offCtx.strokeStyle = isEraser ? '#ffffff' : color;
            offCtx.lineWidth = brushSize * (INTERNAL_WIDTH / 1000);
        }
    }, [color, brushSize, isEraser]);

    const getCanvasRect = () => {
        const canvas = canvasRef.current;
        if (!canvas) return null;
        if (!canvasRectRef.current) {
            canvasRectRef.current = canvas.getBoundingClientRect();
        }
        return canvasRectRef.current;
    };

    const getInternalPos = (e: React.MouseEvent | React.TouchEvent) => {
        const rect = getCanvasRect();
        if (!rect) return { x: 0, y: 0 };

        let clientX: number;
        let clientY: number;
        if ('touches' in e) {
            const touch = e.touches[0] || e.changedTouches[0];
            clientX = touch ? touch.clientX : 0;
            clientY = touch ? touch.clientY : 0;
        } else {
            clientX = (e as React.MouseEvent).clientX;
            clientY = (e as React.MouseEvent).clientY;
        }

        const rawX = Math.floor(((clientX - rect.left) / Math.max(1, rect.width)) * INTERNAL_WIDTH);
        const rawY = Math.floor(((clientY - rect.top) / Math.max(1, rect.height)) * INTERNAL_HEIGHT);
        return {
            x: Math.max(0, Math.min(INTERNAL_WIDTH - 1, rawX)),
            y: Math.max(0, Math.min(INTERNAL_HEIGHT - 1, rawY))
        };
    };

    const drawLine = (ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, strokeColor: string, size: number) => {
        if (x1 === x2 && y1 === y2) {
            ctx.beginPath();
            ctx.fillStyle = strokeColor;
            ctx.arc(x1, y1, size / 2, 0, Math.PI * 2);
            ctx.fill();
            return;
        }
        ctx.beginPath();
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = size;
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    };

    const drawShape = (
        ctx: CanvasRenderingContext2D,
        x1: number,
        y1: number,
        x2: number,
        y2: number,
        strokeColor: string,
        size: number,
        shape: ShapeKind
    ) => {
        ctx.beginPath();
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = size;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        if (shape === 'line') {
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
        } else if (shape === 'circle') {
            const radius = Math.max(1, Math.hypot(x2 - x1, y2 - y1));
            ctx.arc(x1, y1, radius, 0, Math.PI * 2);
            ctx.stroke();
        } else if (shape === 'rect') {
            ctx.strokeRect(
                Math.min(x1, x2),
                Math.min(y1, y2),
                Math.abs(x2 - x1),
                Math.abs(y2 - y1)
            );
        } else if (shape === 'triangle') {
            const topX = (x1 + x2) / 2;
            const topY = Math.min(y1, y2);
            const bottomY = Math.max(y1, y2);
            ctx.moveTo(topX, topY);
            ctx.lineTo(Math.max(x1, x2), bottomY);
            ctx.lineTo(Math.min(x1, x2), bottomY);
            ctx.closePath();
            ctx.stroke();
        }
    };

    const syncToVisible = () => {
        if (syncRafRef.current !== null) {
            cancelAnimationFrame(syncRafRef.current);
            syncRafRef.current = null;
        }
        const rect = getCanvasRect();
        const ctx = ctxRef.current;
        const offscreen = offscreenRef.current;
        if (!rect || !ctx || !offscreen) return;

        ctx.clearRect(0, 0, rect.width, rect.height);
        ctx.drawImage(offscreen, 0, 0, rect.width, rect.height);
    };

    const scheduleSyncToVisible = () => {
        if (syncRafRef.current !== null) return;
        syncRafRef.current = requestAnimationFrame(() => {
            syncRafRef.current = null;
            const rect = getCanvasRect();
            const ctx = ctxRef.current;
            const offscreen = offscreenRef.current;
            if (!rect || !ctx || !offscreen) return;
            ctx.clearRect(0, 0, rect.width, rect.height);
            ctx.drawImage(offscreen, 0, 0, rect.width, rect.height);
        });
    };

    const drawShapePreviewOnVisible = (x1: number, y1: number, x2: number, y2: number, shape: ShapeKind) => {
        const canvas = canvasRef.current;
        const ctx = ctxRef.current;
        if (!canvas || !ctx) return;

        const rect = canvas.getBoundingClientRect();
        const scaleX = rect.width / INTERNAL_WIDTH;
        const scaleY = rect.height / INTERNAL_HEIGHT;
        const displayStroke = Math.max(1.5, brushSize * (rect.width / 1000));

        ctx.save();
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = displayStroke;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        if (shape === 'line') {
            ctx.moveTo(x1 * scaleX, y1 * scaleY);
            ctx.lineTo(x2 * scaleX, y2 * scaleY);
            ctx.stroke();
        } else if (shape === 'circle') {
            const rx = Math.hypot((x2 - x1) * scaleX, (y2 - y1) * scaleY);
            ctx.arc(x1 * scaleX, y1 * scaleY, Math.max(1, rx), 0, Math.PI * 2);
            ctx.stroke();
        } else if (shape === 'rect') {
            const left = Math.min(x1, x2) * scaleX;
            const top = Math.min(y1, y2) * scaleY;
            ctx.strokeRect(left, top, Math.abs(x2 - x1) * scaleX, Math.abs(y2 - y1) * scaleY);
        } else if (shape === 'triangle') {
            const topX = ((x1 + x2) / 2) * scaleX;
            const topY = Math.min(y1, y2) * scaleY;
            const bottomY = Math.max(y1, y2) * scaleY;
            ctx.moveTo(topX, topY);
            ctx.lineTo(Math.max(x1, x2) * scaleX, bottomY);
            ctx.lineTo(Math.min(x1, x2) * scaleX, bottomY);
            ctx.closePath();
            ctx.stroke();
        }
        ctx.restore();
    };

    const flushBatch = useCallback((force = false) => {
        const now = Date.now();
        const timeSinceLastBatch = now - lastBatchTimeRef.current;

        if (strokeBatchRef.current.length > 0 && (force || strokeBatchRef.current.length >= 2 || timeSinceLastBatch > 60)) {
            if (onStrokeBatch) {
                onStrokeBatch({
                    strokes: [...strokeBatchRef.current],
                    timestamp: now
                });
            } else if (onStroke) {
                onStroke(strokeBatchRef.current[strokeBatchRef.current.length - 1]);
            }
            strokeBatchRef.current = [];
            lastBatchTimeRef.current = now;
        }
    }, [onStrokeBatch, onStroke]);

    useEffect(() => {
        const interval = setInterval(() => {
            flushBatch();
        }, 40);

        return () => clearInterval(interval);
    }, [flushBatch]);

    const saveHistory = () => {
        const offCtx = offCtxRef.current;
        if (!offCtx) return;
        if (historyRef.current.length >= MAX_HISTORY_STEPS) historyRef.current.shift();
        historyRef.current.push(offCtx.getImageData(0, 0, INTERNAL_WIDTH, INTERNAL_HEIGHT));
        redoRef.current = [];
    };

    const undo = () => {
        const offCtx = offCtxRef.current;
        if (!offCtx || historyRef.current.length === 0) return;
        if (redoRef.current.length >= MAX_HISTORY_STEPS) redoRef.current.shift();
        redoRef.current.push(offCtx.getImageData(0, 0, INTERNAL_WIDTH, INTERNAL_HEIGHT));
        const previousState = historyRef.current.pop();
        if (previousState) {
            offCtx.putImageData(previousState, 0, 0);
            syncToVisible();
        }
    };

    const redo = () => {
        const offCtx = offCtxRef.current;
        if (!offCtx || redoRef.current.length === 0) return;
        if (historyRef.current.length >= MAX_HISTORY_STEPS) historyRef.current.shift();
        historyRef.current.push(offCtx.getImageData(0, 0, INTERNAL_WIDTH, INTERNAL_HEIGHT));
        const nextState = redoRef.current.pop();
        if (nextState) {
            offCtx.putImageData(nextState, 0, 0);
            syncToVisible();
        }
    };

    const draw = (e: React.MouseEvent | React.TouchEvent) => {
        if ('touches' in e) e.preventDefault();

        const offCtx = offCtxRef.current;
        if (!isDrawingRef.current || !offCtx || !canvasRef.current || isAdmin || isFillMode || isEyedropper) return;

        const { x, y } = getInternalPos(e);

        if (isShapeTool(tool) && shapeStartRef.current) {
            shapeCurrentRef.current = { x, y };
            syncToVisible();
            drawShapePreviewOnVisible(shapeStartRef.current.x, shapeStartRef.current.y, x, y, tool);
            return;
        }

        const currentLast = lastPos.current || { x, y };
        const strokeColor = isEraser ? '#ffffff' : color;
        const internalSize = brushSize * (INTERNAL_WIDTH / 1000);

        drawLine(offCtx, currentLast.x, currentLast.y, x, y, strokeColor, internalSize);
        if (!isEraser) hasInkRef.current = true;
        scheduleSyncToVisible();

        const stroke: DrawStroke = {
            x, y,
            lastX: currentLast.x,
            lastY: currentLast.y,
            color: strokeColor,
            size: internalSize,
            isEraser
        };

        strokeBatchRef.current.push(stroke);
        if (strokeBatchRef.current.length >= 2) flushBatch();

        lastPos.current = { x, y };
    };

    const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
        if (isAdmin) return;
        if (canvasRef.current) {
            canvasRectRef.current = canvasRef.current.getBoundingClientRect();
        }
        if ('touches' in e) {
            e.preventDefault();
            if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
                navigator.vibrate(10);
            }
        }

        const { x, y } = getInternalPos(e);

        if (isEyedropper && offCtxRef.current) {
            const pixel = offCtxRef.current.getImageData(x, y, 1, 1).data;
            const toHex = (v: number) => v.toString(16).padStart(2, '0');
            onPickColor?.(`#${toHex(pixel[0])}${toHex(pixel[1])}${toHex(pixel[2])}`);
            return;
        }

        if (isFillMode) {
            saveHistory();
            if (onStrokeStart) onStrokeStart();
            floodFill(x, y, color);
            return;
        }

        isDrawingRef.current = true;
        saveHistory();
        if (onStrokeStart) onStrokeStart();

        if (isShapeTool(tool)) {
            shapeStartRef.current = { x, y };
            shapeCurrentRef.current = { x, y };
            return;
        }

        lastPos.current = { x, y };
        strokeBatchRef.current = [];
        draw(e);
    };

    const stopDrawing = () => {
        if (isDrawingRef.current && isShapeTool(tool) && shapeStartRef.current && shapeCurrentRef.current && offCtxRef.current) {
            const start = shapeStartRef.current;
            const end = shapeCurrentRef.current;
            const internalSize = brushSize * (INTERNAL_WIDTH / 1000);

            drawShape(offCtxRef.current, start.x, start.y, end.x, end.y, color, internalSize, tool);
            hasInkRef.current = true;
            syncToVisible();

            if (onStroke) {
                onStroke({
                    x: end.x,
                    y: end.y,
                    lastX: start.x,
                    lastY: start.y,
                    color,
                    size: internalSize,
                    isEraser: false,
                    shape: tool
                });
            }
        } else if (isDrawingRef.current) {
            syncToVisible();
        }

        isDrawingRef.current = false;
        lastPos.current = null;
        shapeStartRef.current = null;
        shapeCurrentRef.current = null;
        flushBatch(true);
    };

    const floodFill = (startX: number, startY: number, fillColor: string, emit = true) => {
        const offCtx = offCtxRef.current;
        if (!offCtx) return;

        const imageData = offCtx.getImageData(0, 0, INTERNAL_WIDTH, INTERNAL_HEIGHT);
        const data = imageData.data;

        const getColorAt = (px: number, py: number) => {
            const index = (py * INTERNAL_WIDTH + px) * 4;
            return { r: data[index], g: data[index + 1], b: data[index + 2], a: data[index + 3] };
        };

        const hexToRgb = (hex: string) => {
            if (!/^#[0-9a-fA-F]{6}$/.test(hex)) {
                return { r: 0, g: 0, b: 0, a: 255 };
            }
            const r = parseInt(hex.slice(1, 3), 16);
            const g = parseInt(hex.slice(3, 5), 16);
            const b = parseInt(hex.slice(5, 7), 16);
            return { r, g, b, a: 255 };
        };

        const matchColor = (index: number, target: { r: number; g: number; b: number; a: number }) => {
            const dr = data[index] - target.r;
            const dg = data[index + 1] - target.g;
            const db = data[index + 2] - target.b;
            return (dr * dr + dg * dg + db * db) < 1024;
        };

        const targetColor = getColorAt(startX, startY);
        const replacementColor = hexToRgb(fillColor);

        if (targetColor.r === replacementColor.r && targetColor.g === replacementColor.g && targetColor.b === replacementColor.b) return;

        const stack = [[startX, startY]];
        while (stack.length) {
            const [curX, curY] = stack.pop()!;
            let xPos = curX;
            let idx = (curY * INTERNAL_WIDTH + xPos) * 4;

            while (xPos >= 0 && matchColor(idx, targetColor)) { xPos--; idx -= 4; }
            xPos++; idx += 4;

            let spanAbove = false, spanBelow = false;
            while (xPos < INTERNAL_WIDTH && matchColor(idx, targetColor)) {
                data[idx] = replacementColor.r;
                data[idx + 1] = replacementColor.g;
                data[idx + 2] = replacementColor.b;
                data[idx + 3] = 255;

                if (curY > 0) {
                    const aboveIdx = idx - INTERNAL_WIDTH * 4;
                    const aboveMatch = matchColor(aboveIdx, targetColor);
                    if (!spanAbove && aboveMatch) { stack.push([xPos, curY - 1]); spanAbove = true; }
                    else if (spanAbove && !aboveMatch) { spanAbove = false; }
                }
                if (curY < INTERNAL_HEIGHT - 1) {
                    const belowIdx = idx + INTERNAL_WIDTH * 4;
                    const belowMatch = matchColor(belowIdx, targetColor);
                    if (!spanBelow && belowMatch) { stack.push([xPos, curY + 1]); spanBelow = true; }
                    else if (spanBelow && !belowMatch) { spanBelow = false; }
                }
                xPos++; idx += 4;
            }
        }

        offCtx.putImageData(imageData, 0, 0);
        hasInkRef.current = true;
        syncToVisible();

        if (onStroke && emit) {
            onStroke({ x: startX, y: startY, lastX: startX, lastY: startY, color: fillColor, size: 0, isEraser: false });
        }
    };

    useImperativeHandle(ref, () => ({
        exportImage: () => offscreenRef.current?.toDataURL('image/png') || '',
        hasInk: () => hasInkRef.current,
        loadImage: (dataUrl: string) => {
            if (!validateSafeImageDataUrl(dataUrl) || !offCtxRef.current) return;
            const img = new Image();
            img.onload = () => {
                if (!offCtxRef.current) return;
                offCtxRef.current.fillStyle = '#ffffff';
                offCtxRef.current.fillRect(0, 0, INTERNAL_WIDTH, INTERNAL_HEIGHT);
                offCtxRef.current.drawImage(img, 0, 0, INTERNAL_WIDTH, INTERNAL_HEIGHT);
                hasInkRef.current = true;
                syncToVisible();
            };
            img.src = dataUrl;
        },
        clear: (resetHistory = false) => {
            if (offCtxRef.current) {
                if (!resetHistory) {
                    saveHistory();
                } else {
                    historyRef.current = [];
                    redoRef.current = [];
                }
                offCtxRef.current.fillStyle = '#ffffff';
                offCtxRef.current.fillRect(0, 0, INTERNAL_WIDTH, INTERNAL_HEIGHT);
                hasInkRef.current = false;
                syncToVisible();
            }
        },
        drawRemoteStroke: (stroke: DrawStroke) => {
            if (stroke.size === 0) floodFill(stroke.x, stroke.y, stroke.color, false);
            else if (stroke.shape && offCtxRef.current) {
                drawShape(offCtxRef.current, stroke.lastX, stroke.lastY, stroke.x, stroke.y, stroke.color, stroke.size, stroke.shape);
                hasInkRef.current = true;
                syncToVisible();
            } else if (offCtxRef.current) {
                drawLine(offCtxRef.current, stroke.lastX, stroke.lastY, stroke.x, stroke.y, stroke.color, stroke.size);
                if (!stroke.isEraser) hasInkRef.current = true;
                syncToVisible();
            }
        },
        drawRemoteBatch: (batch: StrokeBatch) => {
            if (offCtxRef.current) {
                batch.strokes.forEach(s => {
                    if (s.shape) {
                        drawShape(offCtxRef.current!, s.lastX, s.lastY, s.x, s.y, s.color, s.size, s.shape);
                        hasInkRef.current = true;
                    } else {
                        drawLine(offCtxRef.current!, s.lastX, s.lastY, s.x, s.y, s.color, s.size);
                        if (!s.isEraser) hasInkRef.current = true;
                    }
                });
                syncToVisible();
            }
        },
        saveHistory,
        undo,
        redo
    }));

    const hideCursorPreview = () => {
        if (cursorRef.current) {
            cursorRef.current.style.opacity = '0';
        }
    };

    const updateCursorPreview = (e: React.MouseEvent) => {
        const el = cursorRef.current;
        if (!el) return;
        if (isAdmin || isFillMode || isEyedropper || shapeMode) {
            el.style.opacity = '0';
            return;
        }
        const rect = getCanvasRect();
        if (!rect) return;
        const displaySize = Math.max(4, brushSize * (rect.width / 1000));
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        el.style.opacity = '1';
        el.style.width = `${displaySize}px`;
        el.style.height = `${displaySize}px`;
        el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    };

    const cursorClass = isAdmin
        ? 'cursor-not-allowed pointer-events-none'
        : isFillMode || isEyedropper
        ? 'cursor-cell'
        : shapeMode
        ? 'cursor-crosshair'
        : 'cursor-none';

    return (
        <div className={`w-full h-full bg-white rounded-xl overflow-hidden relative group ${cursorClass}`}>
            <canvas
                ref={canvasRef}
                aria-label="Drawing canvas"
                className="w-full h-full touch-none"
                style={{ touchAction: 'none' }}
                onMouseDown={startDrawing}
                onMouseUp={stopDrawing}
                onMouseEnter={() => {
                    if (canvasRef.current) {
                        canvasRectRef.current = canvasRef.current.getBoundingClientRect();
                    }
                }}
                onMouseLeave={() => {
                    stopDrawing();
                    hideCursorPreview();
                }}
                onMouseMove={(e) => {
                    updateCursorPreview(e);
                    draw(e);
                }}
                onTouchStart={startDrawing}
                onTouchEnd={stopDrawing}
                onTouchMove={draw}
            />
            {!isAdmin && !isFillMode && !isEyedropper && !shapeMode && (
                <div
                    ref={cursorRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 left-0 rounded-full border-2 border-black shadow-[0_0_0_1px_rgba(255,255,255,0.9)]"
                    style={{
                        opacity: 0,
                        backgroundColor: isEraser ? 'rgba(255,255,255,0.85)' : `${color}55`
                    }}
                />
            )}
        </div>
    );
});

export default GameCanvas;
