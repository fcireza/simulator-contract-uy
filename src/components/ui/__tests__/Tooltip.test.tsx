import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Tooltip from '../Tooltip';

const setup = () => {
  render(
    <>
      <Tooltip label="Ayuda" content="Texto">
        ?
      </Tooltip>
      <p>afuera</p>
    </>,
  );
  return { user: userEvent.setup(), trigger: screen.getByRole('button', { name: 'Ayuda' }) };
};
const tip = () => screen.queryByRole('tooltip');

describe('Tooltip', () => {
  it('opens on hover and closes on leaving', async () => {
    const { user, trigger } = setup();
    await user.hover(trigger);
    expect(tip()?.textContent).toBe('Texto');
    await user.unhover(trigger);
    expect(tip()).toBeNull();
  });

  it('opens on tap and closes on a press outside', () => {
    const { trigger } = setup();
    fireEvent.click(trigger);
    fireEvent.pointerDown(screen.getByRole('tooltip'));
    expect(tip()).not.toBeNull();
    fireEvent.pointerDown(screen.getByText('afuera'));
    expect(tip()).toBeNull();
  });

  it('opens on focus, and closes on Escape or blur', async () => {
    const { user } = setup();
    await user.tab();
    expect(tip()).not.toBeNull();
    await user.keyboard('{Escape}');
    expect(tip()).toBeNull();
    await user.tab({ shift: true });
    await user.tab();
    expect(tip()).not.toBeNull();
    await user.tab();
    expect(tip()).toBeNull();
  });

  it('closes on Escape when it was opened by hover', async () => {
    const { user, trigger } = setup();
    await user.hover(trigger);
    await user.keyboard('{Escape}');
    expect(tip()).toBeNull();
  });
});
