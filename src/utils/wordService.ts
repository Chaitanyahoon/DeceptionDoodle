import { OFFLINE_FALLBACK_WORDS, type WordDifficulty } from '../data/words';

const sampleFallbackWords = (count: number, exclude?: Iterable<string>): string[] => {
    const excludeSet = new Set(Array.from(exclude || [], w => w.toLowerCase()));
    let pool = OFFLINE_FALLBACK_WORDS.filter(w => !excludeSet.has(w.toLowerCase()));
    if (pool.length < count) {
        pool = [...OFFLINE_FALLBACK_WORDS];
    }

    const picked: string[] = [];
    const indices = new Set<number>();
    const target = Math.min(count, pool.length);

    while (picked.length < target) {
        const idx = Math.floor(Math.random() * pool.length);
        if (!indices.has(idx)) {
            indices.add(idx);
            picked.push(pool[idx]);
        }
    }

    return picked;
};

/**
 * Fetch non-repeating secret words from the serverless /api/words endpoint,
 * falling back cleanly to a minimal offline set if the API is unreachable.
 */
export const fetchWordChoices = async (
    difficulty: WordDifficulty = 'mix',
    count = 3,
    exclude?: Iterable<string>
): Promise<string[]> => {
    const excludeList = Array.from(exclude || []);

    try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 4000);
        const resp = await fetch('/api/words', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            cache: 'no-store',
            signal: controller.signal,
            body: JSON.stringify({
                difficulty,
                count,
                exclude: excludeList.slice(-500)
            })
        });
        clearTimeout(timer);

        if (resp.ok) {
            const payload = (await resp.json()) as { words?: unknown };
            if (Array.isArray(payload.words)) {
                const cleanWords = payload.words.filter(
                    (w): w is string => typeof w === 'string' && w.trim().length > 0
                );
                if (cleanWords.length > 0) {
                    return cleanWords.slice(0, count);
                }
            }
        } else {
            console.warn(`[wordService] /api/words returned HTTP ${resp.status}; using offline fallback`);
        }
    } catch (err) {
        console.warn('[wordService] /api/words unreachable; using offline fallback', err);
    }

    return sampleFallbackWords(count, excludeList);
};
