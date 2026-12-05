import React from 'react';
import {
    Circle,
    Eraser,
    PaintBucket,
    Pencil,
    Pipette,
    Plus,
    Redo2,
    Slash,
    Square,
    Trash2,
    Triangle,
    Undo2
} from 'lucide-react';
import type { DrawingTool } from '../network/types';
import { soundManager } from '../utils/SoundManager';

interface DrawingToolbarProps {
    color: string;
    setColor: (color: string) => void;
    brushSize: number;
    setBrushSize: (size: number) => void;
    tool: DrawingTool;
    setTool: (tool: DrawingTool) => void;
    onClear: () => void;
    onUndo?: () => void;
    onRedo?: () => void;
}

// 15 high-contrast artist colors + 1 custom color picker = 16 swatches (clean 8x2 mobile / 16x1 desktop)
const COLORS = [
    '#000000', // Black
    '#6b7280', // Gray
    '#ffffff', // White
    '#78350f', // Brown
    '#fdba74', // Peach
    '#ef4444', // Red
    '#fb7185', // Coral
    '#ec4899', // Pink
    '#f97316', // Orange
    '#eab308', // Yellow
    '#84cc16', // Lime
    '#16a34a', // Green
    '#14b8a6', // Teal
    '#06b6d4', // Cyan
    '#3b82f6', // Blue
];

const SIZE_PRESETS = [
    { label: 'S', size: 4 },
    { label: 'M', size: 10 },
    { label: 'L', size: 18 },
    { label: 'XL', size: 30 }
] as const;

const DRAW_TOOLS: Array<{ id: DrawingTool; label: string; Icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'brush', label: 'Brush', Icon: Pencil },
    { id: 'eraser', label: 'Eraser', Icon: Eraser },
    { id: 'fill', label: 'Fill Bucket', Icon: PaintBucket },
    { id: 'eyedropper', label: 'Pick Color', Icon: Pipette }
];

const SHAPE_TOOLS: Array<{ id: DrawingTool; label: string; Icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'line', label: 'Line (Ruler)', Icon: Slash },
    { id: 'circle', label: 'Circle', Icon: Circle },
    { id: 'rect', label: 'Rectangle', Icon: Square },
    { id: 'triangle', label: 'Triangle', Icon: Triangle }
];

const DrawingToolbar: React.FC<DrawingToolbarProps> = ({
    color,
    setColor,
    brushSize,
    setBrushSize,
    tool,
    setTool,
    onClear,
    onUndo,
    onRedo
}) => {
    const isCustomColor = !COLORS.includes(color.toLowerCase());

    const selectColor = (nextColor: string) => {
        soundManager.playPop();
        setColor(nextColor);
        if (tool === 'eraser' || tool === 'eyedropper') {
            setTool('brush');
        }
    };

    const renderToolButton = ({ id, label, Icon }: { id: DrawingTool; label: string; Icon: React.ComponentType<{ className?: string }> }) => {
        const active = tool === id;
        return (
            <button
                key={id}
                type="button"
                onClick={() => {
                    soundManager.playPop();
                    setTool(id);
                }}
                aria-label={label}
                aria-pressed={active}
                title={label}
                className={`btn-icon transition-transform ${
                    active
                        ? 'bg-primary text-black border-2 border-black shadow-cartoon-sm -translate-y-0.5'
                        : 'text-gray-600 dark:text-slate-300 hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-700 rounded-xl'
                }`}
            >
                <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
        );
    };

    return (
        <div className="w-full max-w-3xl bg-white dark:bg-[#162036] border-[3px] border-black dark:border-slate-500 rounded-2xl shadow-cartoon p-2 sm:p-3 flex flex-col gap-2 z-20 transition-colors duration-200">
            {/* Row 1: Draw Tools | Shape Tools | History Actions */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-800/80 border-2 border-black/15 dark:border-slate-600 rounded-xl p-0.5">
                    {DRAW_TOOLS.map(renderToolButton)}
                </div>

                <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-800/80 border-2 border-black/15 dark:border-slate-600 rounded-xl p-0.5">
                    {SHAPE_TOOLS.map(renderToolButton)}
                </div>

                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        onClick={onUndo}
                        aria-label="Undo"
                        title="Undo (U)"
                        className="btn-icon text-black dark:text-slate-100 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-xl transition-colors"
                    >
                        <Undo2 className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>
                    {onRedo && (
                        <button
                            type="button"
                            onClick={onRedo}
                            aria-label="Redo"
                            title="Redo (R)"
                            className="btn-icon text-black dark:text-slate-100 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-xl transition-colors"
                        >
                            <Redo2 className="w-4 h-4 sm:w-5 sm:h-5" />
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={onClear}
                        aria-label="Clear Canvas"
                        title="Clear Canvas (C)"
                        className="btn-icon text-red-500 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-950/60 rounded-xl transition-colors"
                    >
                        <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>
                </div>
            </div>

            {/* Row 2: Active Preview + Size Presets + Slider */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1 border-t border-gray-100 dark:border-slate-700">
                <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 border-2 border-black dark:border-slate-500 rounded-xl px-2.5 py-1">
                    <span
                        className="rounded-full border border-black shrink-0"
                        style={{
                            width: Math.max(8, Math.min(20, brushSize * 0.6)),
                            height: Math.max(8, Math.min(20, brushSize * 0.6)),
                            backgroundColor: tool === 'eraser' ? '#ffffff' : color
                        }}
                    />
                    <span className="font-mono text-[11px] font-black text-black dark:text-slate-100 w-8">{brushSize}px</span>
                </div>

                <div className="flex items-center gap-1">
                    {SIZE_PRESETS.map(p => (
                        <button
                            key={p.label}
                            type="button"
                            onClick={() => setBrushSize(p.size)}
                            className={`px-2 py-1 rounded-lg text-[11px] font-black border-2 transition-colors ${
                                brushSize === p.size
                                    ? 'bg-primary border-black text-black'
                                    : 'bg-white dark:bg-slate-800 border-gray-300 dark:border-slate-500 text-gray-600 dark:text-slate-300 hover:border-black dark:hover:border-slate-300'
                            }`}
                        >
                            {p.label}
                        </button>
                    ))}
                </div>

                <input
                    type="range"
                    min="2"
                    max="40"
                    value={brushSize}
                    aria-label="Brush size"
                    onChange={(e) => setBrushSize(parseInt(e.target.value))}
                    className="w-24 sm:w-32 h-2.5 bg-gray-200 dark:bg-slate-700 rounded-full appearance-none cursor-pointer border-2 border-black dark:border-slate-500 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-black"
                />
            </div>

            {/* Row 3: Clean 16-Swatch Color Grid (8x2 mobile, 16x1 desktop) */}
            <div className="grid grid-cols-8 sm:grid-cols-16 gap-1.5 justify-items-center pt-1 border-t border-gray-100 dark:border-slate-700 max-w-md sm:max-w-none mx-auto w-full">
                {COLORS.map((c) => {
                    const selected = color.toLowerCase() === c && tool !== 'eraser';
                    return (
                        <button
                            key={c}
                            type="button"
                            onClick={() => selectColor(c)}
                            aria-label={`Color ${c}`}
                            aria-pressed={selected}
                            className={`w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 active:scale-95 ${
                                selected
                                    ? 'border-black dark:border-white scale-110 shadow-cartoon-sm'
                                    : 'border-gray-300 dark:border-slate-500 opacity-90 hover:opacity-100'
                            }`}
                            style={{ backgroundColor: c }}
                        />
                    );
                })}

                <label
                    title="Custom color"
                    aria-label="Custom color picker"
                    className={`w-7 h-7 rounded-full border-2 cursor-pointer flex items-center justify-center transition-transform hover:scale-110 ${
                        isCustomColor && tool !== 'eraser'
                            ? 'border-black scale-110 shadow-cartoon-sm'
                            : 'border-black/50 bg-gradient-to-tr from-pink-400 via-yellow-300 to-cyan-400'
                    }`}
                    style={isCustomColor && tool !== 'eraser' ? { backgroundColor: color } : undefined}
                >
                    <Plus className="w-3.5 h-3.5 text-black drop-shadow-sm" />
                    <input
                        type="color"
                        value={color}
                        onChange={(e) => selectColor(e.target.value)}
                        className="sr-only"
                    />
                </label>
            </div>
        </div>
    );
};

export default DrawingToolbar;
