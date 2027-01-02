import { loadProgress, saveProgress, STORAGE_KEY } from './storage';

const EMPTY_SOLVED = { easy: 0, medium: 0, hard: 0 };

describe('progress storage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns default progress when nothing is stored', () => {
    expect(loadProgress()).toEqual({
      difficulty: 'medium',
      stats: { solved: EMPTY_SOLVED },
    });
  });

  it.each(['easy', 'medium', 'hard'] as const)(
    'loads valid stored progress for %s',
    (difficulty) => {
      const solved = { easy: 1, medium: 2, hard: 3 };
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          difficulty,
          solved,
        }),
      );

      expect(loadProgress()).toEqual({
        difficulty,
        stats: { solved },
      });
    },
  );

  it.each([
    ['{invalid json', 'malformed JSON'],
    ['null', 'null'],
    ['5', 'a primitive'],
    [
      JSON.stringify({ difficulty: 'expert', solved: EMPTY_SOLVED }),
      'an unknown difficulty',
    ],
    [
      JSON.stringify({ difficulty: 'easy', solved: 3 }),
      'a non-object solved value',
    ],
    [
      JSON.stringify({
        difficulty: 'easy',
        solved: { easy: -1, medium: 0, hard: 0 },
      }),
      'a negative easy count',
    ],
    [
      JSON.stringify({
        difficulty: 'easy',
        solved: { easy: 0, medium: 1.5, hard: 0 },
      }),
      'a fractional medium count',
    ],
    [
      JSON.stringify({
        difficulty: 'easy',
        solved: { easy: 0, medium: 0, hard: 'three' },
      }),
      'a non-numeric hard count',
    ],
  ])('falls back to defaults for %s (%s)', (raw) => {
    window.localStorage.setItem(STORAGE_KEY, raw);

    expect(loadProgress()).toEqual({
      difficulty: 'medium',
      stats: { solved: EMPTY_SOLVED },
    });
  });

  it('falls back to defaults when storage cannot be read', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage blocked');
    });

    expect(loadProgress()).toEqual({
      difficulty: 'medium',
      stats: { solved: EMPTY_SOLVED },
    });
  });

  it('saves progress and ignores storage write failures', () => {
    const solved = { easy: 1, medium: 2, hard: 3 };
    saveProgress({
      difficulty: 'hard',
      stats: { solved },
    });

    expect(loadProgress()).toEqual({
      difficulty: 'hard',
      stats: { solved },
    });

    const setItem = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new Error('Storage full');
      });

    expect(() => {
      saveProgress({
        difficulty: 'medium',
        stats: { solved: { easy: 0, medium: 1, hard: 0 } },
      });
    }).not.toThrow();
    expect(setItem).toHaveBeenCalled();
  });
});
