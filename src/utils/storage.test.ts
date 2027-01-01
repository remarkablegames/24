import { loadProgress, saveProgress, STORAGE_KEY } from './storage';

describe('progress storage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns default progress when nothing is stored', () => {
    expect(loadProgress()).toEqual({
      difficulty: 'easy',
      stats: { solved: 0, streak: 0, bestStreak: 0 },
    });
  });

  it.each(['easy', 'medium', 'hard'] as const)(
    'loads valid stored progress for %s',
    (difficulty) => {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          difficulty,
          solved: 3,
          streak: 2,
          bestStreak: 5,
        }),
      );

      expect(loadProgress()).toEqual({
        difficulty,
        stats: { solved: 3, streak: 2, bestStreak: 5 },
      });
    },
  );

  it.each([
    ['{invalid json', 'malformed JSON'],
    ['null', 'null'],
    ['5', 'a primitive'],
    [
      JSON.stringify({
        difficulty: 'expert',
        solved: 1,
        streak: 1,
        bestStreak: 1,
      }),
      'an unknown difficulty',
    ],
    [
      JSON.stringify({
        difficulty: 'easy',
        solved: 'one',
        streak: 1,
        bestStreak: 1,
      }),
      'a non-numeric solved count',
    ],
    [
      JSON.stringify({
        difficulty: 'easy',
        solved: 1.5,
        streak: 1,
        bestStreak: 1,
      }),
      'a fractional solved count',
    ],
    [
      JSON.stringify({
        difficulty: 'easy',
        solved: -1,
        streak: 1,
        bestStreak: 1,
      }),
      'a negative solved count',
    ],
    [
      JSON.stringify({
        difficulty: 'easy',
        solved: 1,
        streak: 'two',
        bestStreak: 1,
      }),
      'a non-numeric streak',
    ],
    [
      JSON.stringify({
        difficulty: 'easy',
        solved: 1,
        streak: 2,
        bestStreak: -3,
      }),
      'a negative best streak',
    ],
  ])('falls back to defaults for %s (%s)', (raw) => {
    window.localStorage.setItem(STORAGE_KEY, raw);

    expect(loadProgress()).toEqual({
      difficulty: 'easy',
      stats: { solved: 0, streak: 0, bestStreak: 0 },
    });
  });

  it('falls back to defaults when storage cannot be read', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage blocked');
    });

    expect(loadProgress()).toEqual({
      difficulty: 'easy',
      stats: { solved: 0, streak: 0, bestStreak: 0 },
    });
  });

  it('saves progress and ignores storage write failures', () => {
    saveProgress({
      difficulty: 'hard',
      stats: { solved: 4, streak: 2, bestStreak: 3 },
    });

    expect(loadProgress()).toEqual({
      difficulty: 'hard',
      stats: { solved: 4, streak: 2, bestStreak: 3 },
    });

    const setItem = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new Error('Storage full');
      });

    expect(() => {
      saveProgress({
        difficulty: 'medium',
        stats: { solved: 1, streak: 1, bestStreak: 1 },
      });
    }).not.toThrow();
    expect(setItem).toHaveBeenCalled();
  });
});
