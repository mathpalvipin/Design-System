import { useState } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { Dialog } from './Dialog.js';
import { getA11yViolations } from '../../test/axe.js';

function getDialog() {
  // { hidden: true } because jsdom has no top layer; we check `open` ourselves
  return screen.getByRole('dialog', { hidden: true });
}

function Demo({ onClose }: { onClose?: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Open</button>
      <Dialog
        open={open}
        onClose={() => {
          setOpen(false);
          onClose?.();
        }}
        title="Delete file"
        description="This can't be undone."
      >
        <p>Content</p>
      </Dialog>
    </>
  );
}

describe('Dialog', () => {
  it('is closed when open is false', () => {
    render(<Dialog open={false} onClose={() => {}} title="Delete file" />);
    expect(getDialog()).not.toHaveAttribute('open');
  });

  it('opens when open is true', () => {
    render(<Dialog open onClose={() => {}} title="Delete file" />);
    expect(getDialog()).toHaveAttribute('open');
  });

  it('is named by its title and described by its description', () => {
    render(
      <Dialog open onClose={() => {}} title="Delete file" description="This can't be undone." />,
    );
    const dialog = getDialog();
    expect(dialog).toHaveAccessibleName('Delete file');
    expect(dialog).toHaveAccessibleDescription("This can't be undone.");
  });

  it('asks to close on Escape instead of closing itself', () => {
    const onClose = vi.fn();
    render(<Dialog open onClose={onClose} title="Delete file" />);
    const cancel = new Event('cancel', { cancelable: true });
    fireEvent(getDialog(), cancel);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(cancel.defaultPrevented).toBe(true);
    expect(getDialog()).toHaveAttribute('open'); // still open until the parent says so
  });

  it('calls onClose from the close button', async () => {
    const onClose = vi.fn();
    render(<Dialog open onClose={onClose} title="Delete file" />);
    await userEvent.click(screen.getByRole('button', { name: 'Close', hidden: true }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes on a backdrop click', () => {
    const onClose = vi.fn();
    render(<Dialog open onClose={onClose} title="Delete file" />);
    const dialog = getDialog();
    fireEvent.pointerDown(dialog);
    fireEvent.click(dialog);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not close on a click inside the content', () => {
    const onClose = vi.fn();
    render(<Dialog open onClose={onClose} title="Delete file"><p>Content</p></Dialog>);
    const content = screen.getByText('Content');
    fireEvent.pointerDown(content);
    fireEvent.click(content);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('does not close when a drag starts inside and ends on the backdrop', () => {
    const onClose = vi.fn();
    render(<Dialog open onClose={onClose} title="Delete file"><p>Content</p></Dialog>);
    fireEvent.pointerDown(screen.getByText('Content'));
    fireEvent.click(getDialog());
    expect(onClose).not.toHaveBeenCalled();
  });

  it('can disable backdrop closing', () => {
    const onClose = vi.fn();
    render(<Dialog open onClose={onClose} title="Delete file" closeOnBackdropClick={false} />);
    const dialog = getDialog();
    fireEvent.pointerDown(dialog);
    fireEvent.click(dialog);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('returns focus to the trigger after closing', async () => {
    render(<Demo />);
    const trigger = screen.getByRole('button', { name: 'Open' });
    await userEvent.click(trigger);
    expect(getDialog()).toHaveAttribute('open');

    await userEvent.click(screen.getByRole('button', { name: 'Close', hidden: true }));
    expect(getDialog()).not.toHaveAttribute('open');
    expect(trigger).toHaveFocus();
  });

  it('has no accessibility violations when open', async () => {
    const { container } = render(
      <Dialog open onClose={() => {}} title="Delete file" description="This can't be undone.">
        <p>Content</p>
      </Dialog>,
    );
    expect(await getA11yViolations(container)).toEqual([]);
  });
});