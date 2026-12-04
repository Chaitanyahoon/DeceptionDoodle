import {
    OFFLINE_FALLBACK_ENTRIES,
    WORD_CATEGORIES,
    type WordCategory,
    type WordChoiceItem,
    type WordDifficulty
} from '../data/words';

const VALID_CATEGORIES = new Set<WordCategory>(WORD_CATEGORIES);

const sampleFallbackEntries = (
    difficulty: WordDifficulty,
    category: WordCategory,
    count: number,
    exclude?: Iterable<string>
): WordChoiceItem[] => {
    const excludeSet = new Set(Array.from(exclude || [], w => w.trim().toLowerCase()).filter(Boolean));
    const categoryPool =
        category === 'Mix'
            ? OFFLINE_FALLBACK_ENTRIES
            : OFFLINE_FALLBACK_ENTRIES.filter(entry => entry.category === category);
    const tierPool =
        difficulty === 'mix'
            ? categoryPool
            : categoryPool.filter(entry => entry.difficulty === difficulty);
    const basePool = tierPool.length > 0 ? tierPool : categoryPool.length > 0 ? categoryPool : OFFLINE_FALLBACK_ENTRIES;

    const fresh = basePool.filter(e => !excludeSet.has(e.word.toLowerCase()));
    const pool = [...fresh, ...basePool.filter(e => excludeSet.has(e.word.toLowerCase()))];

    const picked: WordChoiceItem[] = [];
    const target = Math.min(count, pool.length);
    const usedIndices = new Set<number>();

    // Take from unexcluded prefix first (with randomness within fresh window)
    while (picked.length < target && usedIndices.size < fresh.length) {
        const idx = Math.floor(Math.random() * fresh.length);
        if (!usedIndices.has(idx)) {
            usedIndices.add(idx);
            picked.push(fresh[idx]);
        }
    }
    for (const entry of pool) {
        if (picked.length >= target) break;
        if (!picked.some(p => p.word.toLowerCase() === entry.word.toLowerCase())) {
            picked.push(entry);
        }
    }

    return picked;
};

/**
 * Fetch non-repeating secret word entries with category/difficulty metadata from /api/words,
 * falling back cleanly to curated offline entries if the API is unreachable.
 */
export const fetchWordEntries = async (
    difficulty: WordDifficulty = 'mix',
    count = 3,
    exclude?: Iterable<string>,
    category: WordCategory = 'Mix'
): Promise<WordChoiceItem[]> => {
    const excludeList = Array.from(exclude || []);
    const safeCategory: WordCategory = VALID_CATEGORIES.has(category) ? category : 'Mix';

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
                category: safeCategory,
                count,
                exclude: excludeList.slice(-500)
            })
        });
        clearTimeout(timer);

        if (resp.ok) {
            const payload = (await resp.json()) as { words?: unknown; items?: unknown };
            if (Array.isArray(payload.items)) {
                const cleanItems = payload.items.filter(
                    (item): item is WordChoiceItem =>
                        Boolean(item) &&
                        typeof item === 'object' &&
                        typeof (item as WordChoiceItem).word === 'string' &&
                        (item as WordChoiceItem).word.trim().length > 0 &&
                        typeof (item as WordChoiceItem).category === 'string' &&
                        typeof (item as WordChoiceItem).difficulty === 'string'
                );
                if (cleanItems.length > 0) {
                    return cleanItems.slice(0, count);
                }
            }
            if (Array.isArray(payload.words)) {
                const cleanWords = payload.words.filter(
                    (w): w is string => typeof w === 'string' && w.trim().length > 0
                );
                if (cleanWords.length > 0) {
                    return cleanWords.slice(0, count).map(word => ({
                        word,
                        category: safeCategory === 'Mix' ? 'Objects & Tech' : safeCategory,
                        difficulty: difficulty === 'mix' ? 'medium' : difficulty
                    }));
                }
            }
        } else {
            console.warn(`[wordService] /api/words returned HTTP ${resp.status}; using offline fallback`);
        }
    } catch (err) {
        console.warn('[wordService] /api/words unreachable; using offline fallback', err);
    }

    return sampleFallbackEntries(difficulty, safeCategory, count, excludeList);
};

/**
 * Fetch non-repeating secret word strings from /api/words (convenience wrapper).
 */
export const fetchWordChoices = async (
    difficulty: WordDifficulty = 'mix',
    count = 3,
    exclude?: Iterable<string>,
    category: WordCategory = 'Mix'
): Promise<string[]> => (await fetchWordEntries(difficulty, count, exclude, category)).map(entry => entry.word);
