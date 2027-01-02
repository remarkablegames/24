import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Operator } from 'src/types/game';

import { OperatorButton } from '.';

describe('OperatorButton', () => {
  it.each([
    ['+', 'add', '+'],
    ['-', 'subtract', '−'],
    ['*', 'multiply', '×'],
    ['/', 'divide', '÷'],
  ] as [Operator, string, string][])(
    'renders %s and reports clicks',
    async (operator, name, symbol) => {
      const user = userEvent.setup();
      const onSelect = vi.fn();

      render(
        <OperatorButton
          disabled={false}
          hinted={false}
          operator={operator}
          selected={false}
          onSelect={onSelect}
        />,
      );

      const button = screen.getByRole('button', { name });

      expect(button).toBeVisible();
      expect(button).toHaveTextContent(symbol);
      expect(button).toHaveAttribute('aria-pressed', 'false');

      await user.click(button);

      expect(onSelect).toHaveBeenCalledWith(operator);
    },
  );

  it('shows selected and hinted states', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const { rerender } = render(
      <OperatorButton
        disabled={false}
        hinted={false}
        operator="+"
        selected
        onSelect={onSelect}
      />,
    );

    let button = screen.getByRole('button', { name: 'add' });
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(button).toHaveClass('border-emerald-600');

    await user.click(button);
    expect(onSelect).toHaveBeenCalledWith('+');

    rerender(
      <OperatorButton
        disabled={false}
        hinted
        operator="+"
        selected={false}
        onSelect={onSelect}
      />,
    );

    button = screen.getByRole('button', { name: 'add' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(button).toHaveClass('border-amber-400');
  });

  it('does not fire clicks while disabled', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <OperatorButton
        disabled
        hinted={false}
        operator="*"
        selected={false}
        onSelect={onSelect}
      />,
    );

    const button = screen.getByRole('button', { name: 'multiply' });
    expect(button).toBeDisabled();

    await user.click(button);
    expect(onSelect).not.toHaveBeenCalled();
  });
});
