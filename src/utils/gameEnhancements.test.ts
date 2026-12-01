import { describe, expect, test } from 'vitest';
import { AchievementManager, wordCategoryManager } from './gameEnhancements';
import {
  AVATAR_COLORS,
  AVATAR_EYES,
  AVATAR_GEAR,
  AVATAR_HATS,
  encodeAvatarTraits,
  getAvatarById,
  parseAvatarTraits
} from '../data/avatars';
import { DIFFICULTY_WORDS, WORD_BANK } from '../data/words';

describe('AchievementManager', () => {
  test('should unlock first-game achievement when gamesPlayed >= 1', () => {
    const manager = new AchievementManager();

    const unlocked = manager.checkProgress('player-1', {
      gamesPlayed: 1,
      winStreak: 0,
      accuracy: 0,
      drawTime: 0,
      impostorWins: 0,
      detectionStreak: 0,
      uniquePlayers: 0,
      gamesWon: 0
    });

    expect(unlocked).toContain('first-game');
    expect(unlocked).not.toContain('speed-drawer');
  });

  test('should not unlock first-game achievement when gamesPlayed is 0', () => {
    const manager = new AchievementManager();

    const unlocked = manager.checkProgress('player-2', {
      gamesPlayed: 0,
      winStreak: 0,
      accuracy: 0,
      drawTime: 0,
      impostorWins: 0,
      detectionStreak: 0,
      uniquePlayers: 0,
      gamesWon: 0
    });

    expect(unlocked).not.toContain('first-game');
  });

  test('unlocks speed-drawer when drawTime is between 1 and 9', () => {
    const manager = new AchievementManager();
    const unlocked = manager.checkProgress('player-3', {
      gamesPlayed: 1,
      winStreak: 0,
      accuracy: 100,
      drawTime: 7,
      impostorWins: 0,
      detectionStreak: 0,
      uniquePlayers: 0,
      gamesWon: 1
    });

    expect(unlocked).toContain('speed-drawer');
    expect(unlocked).toContain('perfect-accuracy');
  });
});

describe('WordCategoryManager', () => {
  test('returns unique words for a category and resets gracefully when exhausted', () => {
    const used = new Set<string>();
    const pick = wordCategoryManager.getRandomWords('Animals', 3, used);
    expect(pick).toHaveLength(3);
    expect(new Set(pick).size).toBe(3);

    const allAnimals = wordCategoryManager.getCategory('Animals');
    allAnimals.forEach(w => used.add(w));
    const fallbackPick = wordCategoryManager.getRandomWords('Animals', 3, used);
    expect(fallbackPick).toHaveLength(3);
  });

  test('provides 500+ total words and selects by difficulty tier without repeats', () => {
    expect(WORD_BANK.length).toBeGreaterThanOrEqual(500);
    expect(DIFFICULTY_WORDS.easy.length).toBeGreaterThanOrEqual(150);
    expect(DIFFICULTY_WORDS.medium.length).toBeGreaterThanOrEqual(150);
    expect(DIFFICULTY_WORDS.hard.length).toBeGreaterThanOrEqual(100);

    const used = new Set<string>();
    const hardPick = wordCategoryManager.getWordsByDifficulty('hard', 3, used);
    expect(hardPick).toHaveLength(3);
    hardPick.forEach(w => expect(DIFFICULTY_WORDS.hard).toContain(w));
  });
});

describe('Modular avatars', () => {
  test('provides 10 colors, 10 hat styles (+none), 8 eye styles, and 7 gear items (+none)', () => {
    expect(AVATAR_COLORS).toHaveLength(10);
    expect(AVATAR_HATS).toHaveLength(11);
    expect(AVATAR_EYES).toHaveLength(8);
    expect(AVATAR_GEAR).toHaveLength(8);
  });

  test('encodes and parses custom traits safely', () => {
    const encoded = encodeAvatarTraits({ colorIndex: 9, hat: 'wizard', eyes: 'sus', gear: 'scarf' });
    expect(encoded).toBe('c:9:wizard:sus:scarf');

    const parsed = parseAvatarTraits(encoded);
    expect(parsed.traits.colorIndex).toBe(9);
    expect(parsed.traits.hat).toBe('wizard');
    expect(parsed.traits.eyes).toBe('sus');
    expect(parsed.traits.gear).toBe('scarf');

    const fallback = getAvatarById('unknown-id');
    expect(fallback.id).toBe('unknown-id');
    expect(fallback.name).toBe('Detective');
  });
});
