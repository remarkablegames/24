import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { FaceCard, Tile } from 'src/types/game';
import { createFraction } from 'src/utils/fraction';

import { NumberTile } from '.';

function makeTile(overrides: Partial<Tile> = {}): Tile {
  return {
    id: 1,
    value: createFraction(8),
    face: null,
    merged: false,
    ...overrides,
  };
}

describe('NumberTile', () => {
  it('renders an initial tile and reports clicks', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <NumberTile
        disabled={false}
        hinted={false}
        selected={false}
        tile={makeTile()}
        onSelect={onSelect}
      />,
    );

    const tile = screen.getByRole('button', { name: '8' });

    expect(tile).toBeVisible();
    expect(tile).toHaveAttribute('aria-pressed', 'false');
    expect(tile).toHaveClass('border-slate-200');

    await user.click(tile);

    expect(onSelect).toHaveBeenCalledWith(1);
  });

  it.each([
    ['J', 'Jack', 11],
    ['Q', 'Queen', 12],
    ['K', 'King', 13],
  ] as [FaceCard, string, number][])(
    'renders the %s face card with its numeric value',
    (face, name, value) => {
      render(
        <NumberTile
          disabled={false}
          hinted={false}
          selected={false}
          tile={makeTile({ face, value: createFraction(value) })}
          onSelect={vi.fn()}
        />,
      );

      const tile = screen.getByRole('button', {
        name: `${name} (${String(value)})`,
      });

      expect(tile).toBeVisible();
      expect(tile).toHaveTextContent(face);
      expect(tile).toHaveTextContent(String(value));
    },
  );

  it('renders merged fractions with selected, hinted, and disabled states', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const tile = makeTile({
      id: 7,
      value: createFraction(8, 3),
      merged: true,
    });

    const { rerender } = render(
      <NumberTile
        disabled={false}
        hinted={false}
        selected={false}
        tile={tile}
        onSelect={onSelect}
      />,
    );

    let button = screen.getByRole('button', { name: '8/3' });
    expect(button).toHaveClass('border-slate-200');
    expect(button).toHaveTextContent('8/3');

    await user.click(button);
    expect(onSelect).toHaveBeenCalledWith(7);

    rerender(
      <NumberTile
        disabled={false}
        hinted={false}
        selected
        tile={tile}
        onSelect={onSelect}
      />,
    );

    button = screen.getByRole('button', { name: '8/3' });
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(button).toHaveClass('border-emerald-500');

    rerender(
      <NumberTile
        disabled={false}
        hinted
        selected={false}
        tile={tile}
        onSelect={onSelect}
      />,
    );

    button = screen.getByRole('button', { name: '8/3' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(button).toHaveClass('border-amber-400');

    rerender(
      <NumberTile
        disabled
        hinted={false}
        selected={false}
        tile={tile}
        onSelect={onSelect}
      />,
    );

    button = screen.getByRole('button', { name: '8/3' });
    expect(button).toBeDisabled();
    expect(button).toHaveClass('border-slate-200');

    await user.click(button);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});
