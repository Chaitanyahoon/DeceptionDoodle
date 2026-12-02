import { describe, expect, test } from 'vitest';
import {
    RateLimiter,
    sanitizeAvatarId,
    sanitizeMessage,
    sanitizeName,
    validateDrawStroke,
    validateGameSettings,
    validateGuess,
    validatePlayerName,
    validateSafeImageDataUrl
} from './validation';

describe('validation utilities', () => {
    test('sanitizes and validates player names and messages', () => {
        expect(sanitizeName('   Alice Wonderland Long Name   ')).toBe('Alice Wonderland Lon');
        expect(validatePlayerName('Alice')).toBe(true);
        expect(validatePlayerName('   ')).toBe(false);

        expect(sanitizeMessage('   hello world   ')).toBe('hello world');
        expect(validateGuess('   ')).toBe(false);
        expect(validateGuess('volcano')).toBe(true);
    });

    test('validates game settings bounds', () => {
        expect(validateGameSettings(3, 60).valid).toBe(true);
        expect(validateGameSettings(0, 60).valid).toBe(false);
        expect(validateGameSettings(3, 5).valid).toBe(false);
    });

    test('RateLimiter blocks bursts above threshold', () => {
        const limiter = new RateLimiter(2, 1000);
        expect(limiter.canSend()).toBe(true);
        expect(limiter.canSend()).toBe(true);
        expect(limiter.canSend()).toBe(false);
    });

    test('hardens P2P avatarId, DrawStroke, and raster image URLs', () => {
        expect(sanitizeAvatarId('c:10:ironhelm:ironlights:arcreactor')).toBe('c:10:ironhelm:ironlights:arcreactor');
        expect(sanitizeAvatarId('<script>alert(1)</script>')).toBe('default-hero');

        const clamped = validateDrawStroke({
            x: 99999,
            y: -500,
            lastX: 10,
            lastY: 20,
            color: 'javascript:alert(1)',
            size: 5000,
            isEraser: false,
            shape: 'circle'
        });
        expect(clamped).toEqual({
            x: 1300,
            y: -100,
            lastX: 10,
            lastY: 20,
            color: '#000000',
            size: 100,
            isEraser: false,
            shape: 'circle'
        });

        expect(validateDrawStroke({ x: NaN, y: 0, lastX: 0, lastY: 0, size: 5 })).toBeNull();
        expect(validateSafeImageDataUrl('data:image/png;base64,iVBORw0KGgo=')).toBe(true);
        expect(validateSafeImageDataUrl('data:image/svg+xml;base64,PHN2Zz4=')).toBe(false);
    });
});
