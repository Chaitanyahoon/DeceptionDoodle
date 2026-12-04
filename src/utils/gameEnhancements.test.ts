import { describe, expect, test } from 'vitest';
import { AchievementManager } from './gameEnhancements';
import {
  AVATAR_COLORS,
  AVATAR_EYES,
  AVATAR_GEAR,
  AVATAR_HATS,
  EYE_CATEGORIES,
  GEAR_CATEGORIES,
  HAT_CATEGORIES,
  encodeAvatarTraits,
  getAvatarById,
  isEyeCompatibleWithHat,
  parseAvatarTraits,
  randomizeAvatarTraits,
  resolveCompatibleTraits
} from '../data/avatars';
import { OFFLINE_FALLBACK_WORDS } from '../data/words';
import { DIFFICULTY_WORDS, WORD_BANK, pickWordEntries, pickWords } from '../../api/words';
import { resolveServerIceServers } from '../../api/ice-servers';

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

describe('Server wordBank', () => {
  test('provides 500+ unique cross-tier words and keeps client fallback tiny', () => {
    expect(WORD_BANK.length).toBeGreaterThanOrEqual(500);
    expect(DIFFICULTY_WORDS.easy.length).toBeGreaterThanOrEqual(150);
    expect(DIFFICULTY_WORDS.medium.length).toBeGreaterThanOrEqual(150);
    expect(DIFFICULTY_WORDS.hard.length).toBeGreaterThanOrEqual(100);
    expect(new Set(WORD_BANK.map(w => w.toLowerCase())).size).toBe(WORD_BANK.length);
    expect(OFFLINE_FALLBACK_WORDS.length).toBeLessThanOrEqual(60);
  });

  test('picks unique words by tier, balances mix across tiers, and resets when exhausted', () => {
    const hardPick = pickWords({ difficulty: 'hard', count: 3 });
    expect(hardPick).toHaveLength(3);
    expect(new Set(hardPick).size).toBe(3);
    hardPick.forEach(w => expect(DIFFICULTY_WORDS.hard).toContain(w));

    const mixPick = pickWords({ difficulty: 'mix', count: 3 });
    expect(mixPick).toHaveLength(3);
    expect(DIFFICULTY_WORDS.easy).toContain(mixPick[0]);
    expect(DIFFICULTY_WORDS.medium).toContain(mixPick[1]);
    expect(DIFFICULTY_WORDS.hard).toContain(mixPick[2]);

    const resetPick = pickWords({ difficulty: 'easy', count: 3, exclude: DIFFICULTY_WORDS.easy });
    expect(resetPick).toHaveLength(3);
  });

  test('tracks all dealt words across 20 consecutive turns without repeating a single prompt', () => {
    const seen = new Set<string>();
    const allDealt: string[] = [];

    for (let turn = 0; turn < 20; turn++) {
      const choices = pickWords({ difficulty: 'mix', count: 3, exclude: seen });
      expect(choices).toHaveLength(3);
      choices.forEach(w => {
        expect(seen.has(w)).toBe(false);
        seen.add(w);
        allDealt.push(w);
      });
    }

    expect(allDealt).toHaveLength(60);
    expect(new Set(allDealt).size).toBe(60);
  });

  test('filters by topic category, diversifies mixed hands, and uses fresh entries before LRU fallback', () => {
    const animalHand = pickWordEntries({ category: 'Animals', difficulty: 'mix', count: 3 });
    expect(animalHand).toHaveLength(3);
    animalHand.forEach(item => expect(item.category).toBe('Animals'));

    const mixHand = pickWordEntries({ category: 'Mix', difficulty: 'mix', count: 3 });
    expect(mixHand).toHaveLength(3);
    expect(new Set(mixHand.map(item => item.category)).size).toBe(3);

    const almostAllEasy = DIFFICULTY_WORDS.easy.slice(0, -1);
    const remainingFresh = DIFFICULTY_WORDS.easy[DIFFICULTY_WORDS.easy.length - 1];
    const lruPick = pickWords({ difficulty: 'easy', count: 3, exclude: almostAllEasy });
    expect(lruPick).toContain(remainingFresh);
    expect(lruPick).toHaveLength(3);
  });
});

describe('Server ICE / TURN resolver', () => {
  test('returns public STUN defaults without TURN credentials when unconfigured', async () => {
    const res = await resolveServerIceServers({});
    expect(res.hasTurn).toBe(false);
    expect(res.iceServers.length).toBeGreaterThanOrEqual(3);
  });

  test('includes TURN servers and credentials when configured in server env', async () => {
    const res = await resolveServerIceServers({
      TURN_URLS: 'turn:turn.example.com:3478?transport=udp, turns:turn.example.com:5349?transport=tcp',
      TURN_USERNAME: 'demo-user',
      TURN_CREDENTIAL: 'demo-secret'
    });
    expect(res.hasTurn).toBe(true);
    const turnEntry = res.iceServers.find(s => s.username === 'demo-user');
    expect(turnEntry).toBeDefined();
    expect(turnEntry?.credential).toBe('demo-secret');
    expect(Array.isArray(turnEntry?.urls)).toBe(true);
  });
});

describe('Modular avatars', () => {
  test('provides hero colors, hats, eye styles, and gear varieties', () => {
    expect(AVATAR_COLORS).toHaveLength(14);
    expect(AVATAR_HATS).toHaveLength(15);
    expect(AVATAR_EYES).toHaveLength(12);
    expect(AVATAR_GEAR).toHaveLength(15);
  });

  test('encodes and parses hero and custom traits safely', () => {
    const encoded = encodeAvatarTraits({ colorIndex: 10, hat: 'thorwing', eyes: 'ironlights', gear: 'mjolnir' });
    expect(encoded).toBe('c:10:thorwing:ironlights:mjolnir');

    const parsed = parseAvatarTraits(encoded);
    expect(parsed.traits.colorIndex).toBe(10);
    expect(parsed.traits.hat).toBe('thorwing');
    expect(parsed.traits.eyes).toBe('ironlights');
    expect(parsed.traits.gear).toBe('mjolnir');

    const ironPreset = getAvatarById('iron-hero');
    expect(ironPreset.name).toBe('Iron Man');
    expect(ironPreset.traits.hat).toBe('ironhelm');
    expect(ironPreset.traits.gear).toBe('arcreactor');

    const thorPreset = getAvatarById('thunder-god');
    expect(thorPreset.name).toBe('Thor');
    expect(thorPreset.traits.hat).toBe('thorwing');
    expect(thorPreset.traits.gear).toBe('mjolnir');

    const batPreset = getAvatarById('bat-knight');
    expect(batPreset.name).toBe('Batman');
    expect(batPreset.traits.hat).toBe('batcowl');
    expect(batPreset.traits.gear).toBe('batcrest');

    const superPreset = getAvatarById('super-hero');
    expect(superPreset.name).toBe('Superman');
    expect(superPreset.traits.hat).toBe('supercurl');
    expect(superPreset.traits.gear).toBe('supercrest');

    const fallback = getAvatarById('unknown-id');
    expect(fallback.id).toBe('unknown-id');
    expect(fallback.name).toBe('Default Hero');
  });

  test('smart randomizer always generates compatible non-overlapping hero combos', () => {
    const blockedForIronHelm = new Set(['shades', 'visor', 'rubyvisor', 'eyepatch']);
    const blockedForCowls = new Set(['shades', 'eyepatch']);
    const cowls = new Set(['batcowl', 'opticcowl', 'magneto', 'caphelm', 'spideymask', 'panther']);

    for (let i = 0; i < 100; i += 1) {
      const rolled = randomizeAvatarTraits();
      expect(AVATAR_COLORS[rolled.colorIndex]).toBeDefined();
      expect(rolled.hat).not.toBe('none');
      expect(rolled.gear).not.toBe('none');
      expect(isEyeCompatibleWithHat(rolled.hat, rolled.eyes)).toBe(true);
      if (rolled.hat === 'ironhelm') {
        expect(blockedForIronHelm.has(rolled.eyes)).toBe(false);
      }
      if (cowls.has(rolled.hat)) {
        expect(blockedForCowls.has(rolled.eyes)).toBe(false);
      }
    }
  });

  test('custom build categories partition all traits and resolve hat/eye conflicts', () => {
    const flatHats = HAT_CATEGORIES.flatMap(c => c.items);
    const flatEyes = EYE_CATEGORIES.flatMap(c => c.items);
    const flatGear = GEAR_CATEGORIES.flatMap(c => c.items);

    expect(new Set(flatHats)).toEqual(new Set(AVATAR_HATS));
    expect(flatHats.length).toBe(AVATAR_HATS.length);
    expect(new Set(flatEyes)).toEqual(new Set(AVATAR_EYES));
    expect(flatEyes.length).toBe(AVATAR_EYES.length);
    expect(new Set(flatGear)).toEqual(new Set(AVATAR_GEAR));
    expect(flatGear.length).toBe(AVATAR_GEAR.length);

    expect(isEyeCompatibleWithHat('ironhelm', 'spidey')).toBe(false);
    expect(isEyeCompatibleWithHat('spideymask', 'rubyvisor')).toBe(false);
    expect(isEyeCompatibleWithHat('batcowl', 'shades')).toBe(false);
    expect(isEyeCompatibleWithHat('opticcowl', 'rubyvisor')).toBe(true);
    expect(isEyeCompatibleWithHat('herohair', 'eyepatch')).toBe(true);

    expect(resolveCompatibleTraits({ colorIndex: 0, hat: 'ironhelm', eyes: 'shades', gear: 'mjolnir' }).eyes).toBe(
      'ironlights'
    );
    expect(resolveCompatibleTraits({ colorIndex: 0, hat: 'panther', eyes: 'visor', gear: 'claws' }).eyes).toBe(
      'spidey'
    );
    expect(resolveCompatibleTraits({ colorIndex: 11, hat: 'opticcowl', eyes: 'rubyvisor', gear: 'xstrap' }).eyes).toBe(
      'rubyvisor'
    );
  });
});
