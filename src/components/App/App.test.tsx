import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { generateHand } from 'src/utils/puzzle';
import { STORAGE_KEY } from 'src/utils/storage';

import { App } from '.';

vi.mock('../../utils/puzzle', async (importOriginal) => {
  const actual = await importOriginal<typeof import('src/utils/puzzle')>();

  return {
    ...actual,
    generateHand: vi.fn(),
  };
});

const mockGenerateHand = vi.mocked(generateHand);

function tileGroup() {
  return within(screen.getByRole('group', { name: 'Number tiles' }));
}

function statValues() {
  const stats = screen.getByLabelText('Your stats');

  return Array.from(stats.querySelectorAll('dd')).map(
    (item) => item.textContent,
  );
}

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear();
    mockGenerateHand.mockReset();
  });

  it('plays a full round, updates stats, and starts the next puzzle', async () => {
    const user = userEvent.setup();
    mockGenerateHand
      .mockReturnValueOnce([1, 1, 1, 8])
      .mockReturnValueOnce([2, 3, 4, 6]);

    render(<App />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Twenty-Four' }),
    ).toBeVisible();
    expect(screen.getByRole('button', { name: 'Easy 1–9' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(tileGroup().getAllByRole('button', { name: '1' })).toHaveLength(3);
    expect(tileGroup().getByRole('button', { name: '8' })).toBeVisible();
    expect(screen.getByText('Solved')).toBeVisible();
    expect(statValues()).toEqual(['0']);

    await user.click(tileGroup().getAllByRole('button', { name: '1' })[0]);
    await user.click(screen.getByRole('button', { name: 'add' }));
    await user.click(tileGroup().getAllByRole('button', { name: '1' })[1]);

    await user.click(tileGroup().getByRole('button', { name: '1' }));
    await user.click(screen.getByRole('button', { name: 'add' }));
    await user.click(tileGroup().getByRole('button', { name: '2' }));

    await user.click(tileGroup().getByRole('button', { name: '8' }));
    await user.click(screen.getByRole('button', { name: 'multiply' }));
    await user.click(tileGroup().getByRole('button', { name: '3' }));

    expect(screen.getByRole('status')).toHaveTextContent('You made 24!');
    expect(
      screen.getByRole('heading', { level: 2, name: 'You made 24!' }),
    ).toBeVisible();
    expect(
      screen.getByRole('region', { name: 'You made 24!' }),
    ).toHaveTextContent('One solution: (1 + 1 + 1) × 8 = 24');
    expect(statValues()).toEqual(['1']);
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe(
      JSON.stringify({
        difficulty: 'easy',
        solved: { easy: 1, medium: 0, hard: 0 },
      }),
    );

    await user.click(screen.getByRole('button', { name: 'Next puzzle' }));

    expect(mockGenerateHand).toHaveBeenCalledTimes(2);
    expect(mockGenerateHand).toHaveBeenNthCalledWith(
      2,
      'easy',
      expect.any(Function),
      [1, 1, 1, 8],
    );
    expect(
      screen.queryByRole('heading', { level: 2, name: 'You made 24!' }),
    ).not.toBeInTheDocument();
    expect(tileGroup().getByRole('button', { name: '2' })).toBeVisible();
    expect(tileGroup().getByRole('button', { name: '3' })).toBeVisible();
    expect(tileGroup().getByRole('button', { name: '4' })).toBeVisible();
    expect(tileGroup().getByRole('button', { name: '6' })).toBeVisible();
    expect(statValues()).toEqual(['1']);
  });

  it('supports hints, undo, reset, and difficulty changes', async () => {
    const user = userEvent.setup();
    mockGenerateHand
      .mockReturnValueOnce([1, 1, 1, 8])
      .mockReturnValueOnce([10, 11, 12, 13])
      .mockReturnValueOnce([1, 1, 2, 6]);

    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Hint' }));
    expect(screen.getByRole('status')).toHaveTextContent('Try 1 + 1 = 2.');

    await user.click(tileGroup().getAllByRole('button', { name: '1' })[0]);
    await user.click(screen.getByRole('button', { name: 'add' }));
    await user.click(tileGroup().getAllByRole('button', { name: '1' })[1]);
    expect(screen.getByText('Moves 1/3')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByText('Moves 0/3')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Undo' })).toBeDisabled();

    await user.click(tileGroup().getAllByRole('button', { name: '1' })[0]);
    await user.click(screen.getByRole('button', { name: 'add' }));
    await user.click(tileGroup().getAllByRole('button', { name: '1' })[1]);
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(tileGroup().getAllByRole('button', { name: '1' })).toHaveLength(3);
    expect(screen.getByRole('button', { name: 'Reset' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Easy 1–9' }));
    expect(mockGenerateHand).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Hard 1–13' }));
    expect(mockGenerateHand).toHaveBeenNthCalledWith(
      2,
      'hard',
      expect.any(Function),
      [1, 1, 1, 8],
    );
    expect(screen.getByRole('button', { name: 'Hard 1–13' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Easy 1–9' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(screen.getByText('Solved')).toBeVisible();
    expect(
      screen.getByText('Hard: Few routes, face cards welcome · numbers 1–13'),
    ).toBeVisible();
    expect(tileGroup().getByRole('button', { name: '10' })).toBeVisible();
    expect(
      tileGroup().getByRole('button', { name: 'Jack (11)' }),
    ).toBeVisible();
    expect(
      tileGroup().getByRole('button', { name: 'Queen (12)' }),
    ).toBeVisible();
    expect(
      tileGroup().getByRole('button', { name: 'King (13)' }),
    ).toBeVisible();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe(
      JSON.stringify({
        difficulty: 'hard',
        solved: { easy: 0, medium: 0, hard: 0 },
      }),
    );

    await user.click(screen.getByRole('button', { name: 'Hard 1–13' }));
    expect(mockGenerateHand).toHaveBeenCalledTimes(2);

    await user.click(screen.getByRole('button', { name: 'Medium 1–10' }));
    expect(mockGenerateHand).toHaveBeenNthCalledWith(
      3,
      'medium',
      expect.any(Function),
      [10, 11, 12, 13],
    );
    expect(screen.getByRole('button', { name: 'Medium 1–10' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(tileGroup().getAllByRole('button', { name: '1' })).toHaveLength(2);
    expect(tileGroup().getByRole('button', { name: '2' })).toBeVisible();
    expect(tileGroup().getByRole('button', { name: '6' })).toBeVisible();
  });

  it('restores saved difficulty and per-difficulty solved counts on load', async () => {
    const user = userEvent.setup();
    mockGenerateHand.mockReturnValue([10, 11, 12, 13]);
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        difficulty: 'hard',
        solved: { easy: 2, medium: 3, hard: 7 },
      }),
    );

    render(<App />);

    expect(mockGenerateHand).toHaveBeenCalledWith('hard', expect.any(Function));
    expect(screen.getByRole('button', { name: 'Hard 1–13' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByText('Solved')).toBeVisible();
    expect(statValues()).toEqual(['7']);
    expect(
      tileGroup().getByRole('button', { name: 'Jack (11)' }),
    ).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Easy 1–9' }));

    expect(screen.getByText('Solved')).toBeVisible();
    expect(statValues()).toEqual(['2']);
  });
});
