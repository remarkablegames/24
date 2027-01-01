import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { HowToPlay } from '.';

describe('HowToPlay', () => {
  it('expands and collapses the instructions', async () => {
    const user = userEvent.setup();
    const { container } = render(<HowToPlay />);

    const summary = screen.getByText('How to play');
    const details = container.querySelector('details');

    expect(summary).toBeVisible();
    expect(details).not.toHaveAttribute('open');

    await user.click(summary);

    expect(details).toHaveAttribute('open');
    expect(
      screen.getByText('Use all four numbers exactly once.'),
    ).toBeInTheDocument();

    await user.click(summary);

    expect(details).not.toHaveAttribute('open');
  });
});
