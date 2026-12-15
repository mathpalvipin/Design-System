import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, Dialog } from '@UI-lib/ui';

const meta = {
  title: 'Components/Dialog',
  component: Dialog,
  args: { open: false, onClose: () => {}, title: 'Dialog title' },
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open dialog</Button>
        <Dialog {...args} open={open} onClose={() => setOpen(false)} title="Edit profile"
          description="Changes are saved when you press Save.">
          <p>Dialog content goes here.</p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={() => setOpen(false)}>Save</Button>
          </div>
        </Dialog>
      </>
    );
  },
};

// destructive action: focus starts on the safe choice
export const Confirmation: Story = {
  render: (args) => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button variant="danger" onClick={() => setOpen(true)}>Delete file</Button>
        <Dialog {...args} open={open} onClose={() => setOpen(false)} title="Delete file?"
          description="This permanently deletes report.pdf. This can't be undone."
          closeOnBackdropClick={false}>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <Button variant="secondary" autoFocus onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="danger" onClick={() => setOpen(false)}>Delete</Button>
          </div>
        </Dialog>
      </>
    );
  },
};

export const LongContent: Story = {
  render: (args) => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open long dialog</Button>
        <Dialog {...args} open={open} onClose={() => setOpen(false)} title="Terms of service">
          {Array.from({ length: 30 }, (_, i) => (
            <p key={i}>Paragraph {i + 1} of the terms.</p>
          ))}
        </Dialog>
      </>
    );
  },
};