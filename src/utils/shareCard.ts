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

    // Left Pane: Framed Artwork Poster clipped cleanly inside outer black border
    const artX = cx + 36;
    const artY = cy + 36;
    const artSize = ch - 72;
    const captionHeight = 56;
    const drawAreaH = artSize - captionHeight;

    ctx.fillStyle = '#000000';
    drawRoundedRect(ctx, artX + 10, artY + 10, artSize, artSize, 28);
    ctx.fill();

    ctx.save();
    drawRoundedRect(ctx, artX, artY, artSize, artSize, 28);
    ctx.clip();

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(artX, artY, artSize, artSize);

    if (artwork?.dataUrl) {
        const img = await loadImage(artwork.dataUrl);
        if (img) {
            ctx.drawImage(img, artX + 14, artY + 12, artSize - 28, drawAreaH - 22);
        }
    } else {
        ctx.fillStyle = '#6B7280';
        ctx.font = '800 28px Fredoka, Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Match Complete!', artX + artSize / 2, artY + drawAreaH / 2);
        ctx.textAlign = 'left';
    }

    // Integrated caption footer flush inside artwork frame
    ctx.fillStyle = '#FFEB3B';
    ctx.fillRect(artX, artY + drawAreaH, artSize, captionHeight);

    ctx.beginPath();
    ctx.moveTo(artX, artY + drawAreaH);
    ctx.lineTo(artX + artSize, artY + drawAreaH);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#000000';
    ctx.stroke();

    ctx.fillStyle = '#000000';
    ctx.font = '900 22px Fredoka, Inter, sans-serif';
    ctx.fillText(fitText(ctx, spec.wordBadge, artSize - 190), artX + 22, artY + drawAreaH + 35);
    if (spec.subBadge) {
        ctx.textAlign = 'right';
        ctx.font = '700 17px Fredoka, Inter, sans-serif';
        ctx.fillStyle = artwork?.fakeArtistName ? '#991B1B' : '#1F2937';
        ctx.fillText(fitText(ctx, spec.subBadge, 210), artX + artSize - 22, artY + drawAreaH + 34);
        ctx.textAlign = 'left';
    }

    ctx.restore();

    ctx.lineWidth = 6;
    ctx.strokeStyle = '#000000';
    drawRoundedRect(ctx, artX, artY, artSize, artSize, 28);
    ctx.stroke();

    // Right Pane: Clean editorial scoreboard
    const rightX = artX + artSize + 44;
    const rightW = cw - (artSize + 116);

    // Eyebrow brand + mode pills
    ctx.fillStyle = '#FFEB3B';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#000000';
    drawRoundedRect(ctx, rightX, artY + 4, 214, 38, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#000000';
    ctx.font = '900 18px Fredoka, Inter, sans-serif';
    ctx.fillText('DECEPTION DOODLE', rightX + 16, artY + 29);

    ctx.fillStyle = gameMode === 'FAKE_ARTIST' ? '#FECACA' : '#BBF7D0';
    drawRoundedRect(ctx, rightX + 226, artY + 4, 178, 38, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#000000';
    ctx.font = '800 16px Fredoka, Inter, sans-serif';
    ctx.fillText(spec.modeLabel, rightX + 242, artY + 28);

    // Winner Headline + subtitle
    ctx.fillStyle = '#000000';
    ctx.font = '900 46px Fredoka, Inter, sans-serif';
    ctx.fillText(fitText(ctx, spec.title, rightW), rightX, artY + 102);

    ctx.fillStyle = '#4B5563';
    ctx.font = '700 20px Fredoka, Inter, sans-serif';
    ctx.fillText(
        gameMode === 'FAKE_ARTIST' ? 'Master Deceiver' : 'Doodle Champion',
        rightX,
        artY + 132
    );

    // Top 4 Leaderboard rows with rank medals
    const medalColors = ['#FFEB3B', '#E5E7EB', '#FED7AA', '#FFFFFF'];
    let rowY = artY + 164;
    for (const row of spec.topPlayers) {
        ctx.fillStyle = row.isWinner ? '#FEF9C3' : '#FFFFFF';
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = '#000000';
        drawRoundedRect(ctx, rightX, rowY, rightW, 64, 16);
        ctx.fill();
        ctx.stroke();

        // Circular rank badge
        ctx.fillStyle = medalColors[row.rank - 1] || '#FFFFFF';
        ctx.beginPath();
        ctx.arc(rightX + 32, rowY + 32, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.fillStyle = '#000000';
        ctx.textAlign = 'center';
        ctx.font = '900 17px Fredoka, Inter, sans-serif';
        ctx.fillText(`${row.rank}`, rightX + 32, rowY + 38);

        ctx.textAlign = 'left';
        ctx.font = '900 22px Fredoka, Inter, sans-serif';
        ctx.fillText(fitText(ctx, row.name, rightW - 180), rightX + 64, rowY + 39);

        ctx.textAlign = 'right';
        ctx.font = '900 23px ui-monospace, monospace';
        ctx.fillText(`${row.score} pts`, rightX + rightW - 20, rowY + 39);
        ctx.textAlign = 'left';

        rowY += 76;
    }

    // Subtle bottom-right host watermark
    ctx.fillStyle = '#6B7280';
    ctx.textAlign = 'right';
    ctx.font = '700 16px Inter, sans-serif';
    ctx.fillText(`Play free · ${spec.footerHost}`, rightX + rightW, artY + artSize - 4);
    ctx.textAlign = 'left';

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
