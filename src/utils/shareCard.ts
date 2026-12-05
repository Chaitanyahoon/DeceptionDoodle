import type { GameMode, Player } from '../network/types';

export interface RoundArtwork {
    id: string;
    round: number;
    word: string;
    category?: string;
    mode: GameMode;
    dataUrl: string;
    fakeArtistName?: string;
    drawerName?: string;
}

export interface ShareCardSpec {
    title: string;
    modeLabel: string;
    wordBadge: string;
    subBadge?: string;
    topPlayers: Array<{ rank: number; name: string; score: number; isWinner: boolean }>;
    footerHost: string;
}

export const maskRoomCode = (roomId?: string): string => {
    const len = roomId ? Math.min(8, Math.max(5, roomId.trim().length)) : 5;
    return '•'.repeat(len);
};

export const resolveShareHost = (hostname?: string): string => {
    const clean = (hostname || '').trim().toLowerCase();
    const hostOnly = clean.split(':')[0];
    if (!hostOnly || hostOnly === 'localhost' || hostOnly === '127.0.0.1' || hostOnly.endsWith('.local')) {
        return 'Deception Doodle';
    }
    return clean;
};

export const buildShareCardSpec = ({
    players,
    gameMode,
    artwork,
    hostname
}: {
    players: Player[];
    gameMode: GameMode;
    artwork?: RoundArtwork;
    hostname?: string;
}): ShareCardSpec => {
    const sorted = [...players].sort((a, b) => b.score - a.score);
    const winner = sorted[0];
    const modeLabel = gameMode === 'FAKE_ARTIST' ? 'Fake Artist Mode' : 'Classic Mode';
    const wordText = artwork?.word?.trim() || 'Secret Doodle';
    const subBadge = artwork?.fakeArtistName
        ? `Fake Artist: ${artwork.fakeArtistName}`
        : artwork?.drawerName
          ? `Drawn by ${artwork.drawerName}`
          : undefined;

    return {
        title: winner ? `${winner.name} Wins!` : 'Match Results',
        modeLabel,
        wordBadge: `Word: ${wordText}`,
        subBadge,
        topPlayers: sorted.slice(0, 4).map((p, index) => ({
            rank: index + 1,
            name: p.name,
            score: p.score,
            isWinner: index === 0
        })),
        footerHost: resolveShareHost(hostname)
    };
};

const drawRoundedRect = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
};

const fitText = (ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string => {
    if (ctx.measureText(text).width <= maxWidth) return text;
    let out = text;
    while (out.length > 1 && ctx.measureText(`${out}...`).width > maxWidth) {
        out = out.slice(0, -1);
    }
    return `${out}...`;
};

const loadImage = (src: string): Promise<HTMLImageElement | null> =>
    new Promise(resolve => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
    });

/**
 * Render a 1200x675 branded PNG scorecard + round canvas artwork completely client-side.
 */
export const renderMatchShareCardBlob = async ({
    players,
    gameMode,
    artwork,
    hostname
}: {
    players: Player[];
    gameMode: GameMode;
    artwork?: RoundArtwork;
    hostname?: string;
}): Promise<Blob> => {
    const W = 1200;
    const H = 675;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not acquire 2D context for share card');

    const spec = buildShareCardSpec({
        players,
        gameMode,
        artwork,
        hostname: hostname ?? (typeof window !== 'undefined' ? window.location.host : undefined)
    });

    // Blue dotted backdrop
    ctx.fillStyle = '#1E88E5';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
    for (let x = 18; x < W; x += 30) {
        for (let y = 18; y < H; y += 30) {
            ctx.beginPath();
            ctx.arc(x, y, 2.5, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // Main cartoon card frame + hard shadow
    const cx = 44;
    const cy = 40;
    const cw = W - 88;
    const ch = H - 80;
    ctx.fillStyle = '#000000';
    drawRoundedRect(ctx, cx + 14, cy + 14, cw, ch, 36);
    ctx.fill();

    ctx.fillStyle = '#FFFDF5';
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#000000';
    drawRoundedRect(ctx, cx, cy, cw, ch, 36);
    ctx.fill();
    ctx.stroke();

    // Left Pane: Artwork preview frame
    const artSize = 440;
    const artX = cx + 44;
    const artY = cy + 88;

    ctx.fillStyle = '#000000';
    drawRoundedRect(ctx, artX + 8, artY + 8, artSize, artSize, 26);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.lineWidth = 5;
    drawRoundedRect(ctx, artX, artY, artSize, artSize, 26);
    ctx.fill();
    ctx.stroke();

    if (artwork?.dataUrl) {
        const img = await loadImage(artwork.dataUrl);
        if (img) {
            ctx.save();
            drawRoundedRect(ctx, artX + 4, artY + 4, artSize - 8, artSize - 8, 22);
            ctx.clip();
            ctx.drawImage(img, artX + 4, artY + 4, artSize - 8, artSize - 8);
            ctx.restore();
        }
    } else {
        ctx.fillStyle = '#6B7280';
        ctx.font = '800 28px Fredoka, Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Match Complete!', artX + artSize / 2, artY + artSize / 2);
        ctx.textAlign = 'left';
    }

    // Header brand badge above artwork
    ctx.fillStyle = '#FFEB3B';
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, artX, cy + 28, 250, 44, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#000000';
    ctx.font = '900 22px Fredoka, Inter, sans-serif';
    ctx.fillText('DECEPTION DOODLE', artX + 18, cy + 57);

    // Mode pill next to brand badge
    ctx.fillStyle = gameMode === 'FAKE_ARTIST' ? '#FECACA' : '#BBF7D0';
    drawRoundedRect(ctx, artX + 264, cy + 28, 176, 44, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#000000';
    ctx.font = '800 18px Fredoka, Inter, sans-serif';
    ctx.fillText(spec.modeLabel, artX + 280, cy + 56);

    // Right Pane: Winner, Badges & Leaderboard
    const rightX = artX + artSize + 44;
    const rightW = cw - (artSize + 132);

    ctx.fillStyle = '#000000';
    ctx.font = '900 44px Fredoka, Inter, sans-serif';
    ctx.fillText(fitText(ctx, spec.title, rightW), rightX, cy + 128);

    // Secret word + Fake artist pills
    let pillY = cy + 150;
    ctx.fillStyle = '#FFEB3B';
    ctx.lineWidth = 3.5;
    drawRoundedRect(ctx, rightX, pillY, rightW, 46, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#000000';
    ctx.font = '800 22px Fredoka, Inter, sans-serif';
    ctx.fillText(fitText(ctx, spec.wordBadge, rightW - 28), rightX + 16, pillY + 30);

    pillY += 58;
    if (spec.subBadge) {
        ctx.fillStyle = artwork?.fakeArtistName ? '#FEE2E2' : '#DBEAFE';
        drawRoundedRect(ctx, rightX, pillY, rightW, 40, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#000000';
        ctx.font = '800 19px Fredoka, Inter, sans-serif';
        ctx.fillText(fitText(ctx, spec.subBadge, rightW - 28), rightX + 16, pillY + 26);
        pillY += 54;
    } else {
        pillY += 12;
    }

    // Player rows (top 4)
    for (const row of spec.topPlayers) {
        ctx.fillStyle = row.isWinner ? '#FEF08A' : '#FFFFFF';
        ctx.lineWidth = 3.5;
        drawRoundedRect(ctx, rightX, pillY, rightW, 56, 14);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#000000';
        ctx.font = '900 21px Fredoka, Inter, sans-serif';
        ctx.fillText(`#${row.rank}  ${fitText(ctx, row.name, rightW - 140)}`, rightX + 16, pillY + 35);

        ctx.textAlign = 'right';
        ctx.font = '900 22px ui-monospace, monospace';
        ctx.fillText(`${row.score}`, rightX + rightW - 18, pillY + 36);
        ctx.textAlign = 'left';

        pillY += 66;
    }

    // Footer watermark
    ctx.fillStyle = '#4B5563';
    ctx.font = '700 18px Inter, sans-serif';
    ctx.fillText(`Play free · ${spec.footerHost}`, artX, cy + ch - 24);

    return new Promise((resolve, reject) => {
        canvas.toBlob(blob => {
            if (blob) resolve(blob);
            else reject(new Error('Canvas PNG export failed'));
        }, 'image/png');
    });
};

export const shareOrDownloadMatchCard = async ({
    players,
    gameMode,
    artwork,
    downloadOnly = false
}: {
    players: Player[];
    gameMode: GameMode;
    artwork?: RoundArtwork;
    downloadOnly?: boolean;
}): Promise<'shared' | 'downloaded'> => {
    const blob = await renderMatchShareCardBlob({ players, gameMode, artwork });
    const filename = `deception-doodle-${artwork?.word ? artwork.word.toLowerCase().replace(/[^a-z0-9]+/g, '-') : 'match'}.png`;
    const file = new File([blob], filename, { type: 'image/png' });

    if (
        !downloadOnly &&
        typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        navigator.canShare?.({ files: [file] })
    ) {
        try {
            await navigator.share({
                files: [file],
                title: 'Deception Doodle Match Card',
                text: artwork?.word
                    ? `Check out our Deception Doodle drawing for "${artwork.word}"!`
                    : 'Check out our Deception Doodle match results!'
            });
            return 'shared';
        } catch (err) {
            if ((err as { name?: string } | null)?.name === 'AbortError') {
                throw err;
            }
            // Fall through to PNG download if native share failed unexpectedly
        }
    }

    const url = URL.createObjectURL(blob);
    try {
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
    } finally {
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    return 'downloaded';
};
