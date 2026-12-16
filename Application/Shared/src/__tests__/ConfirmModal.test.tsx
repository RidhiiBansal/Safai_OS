// @vitest-environment jsdom
import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ConfirmModal } from '../components/ConfirmModal';

describe('ConfirmModal', () => {
  it('renders nothing when isOpen is false', () => {
    render(
      <ConfirmModal
        isOpen={false}
        title="Delete record"
        description="This action cannot be undone."
        confirmLabel="Confirm"
        cancelLabel="Cancel"
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />,
    );

    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('renders dialog with ARIA attributes when open', () => {
    render(
      <ConfirmModal
        isOpen
        title="Reject cleanup evidence"
        description="Are you sure you want to reject this submission?"
        confirmLabel="Reject"
        cancelLabel="Keep"
        variant="danger"
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />,
    );

    const dialog = screen.getByRole('dialog', { name: /reject cleanup evidence/i });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('aria-labelledby');
    expect(dialog).toHaveAttribute('aria-describedby');
    expect(screen.getByText(/are you sure you want to reject this submission\?/i)).toBeInTheDocument();
  });

  it('calls onConfirm and onCancel when action buttons are clicked', () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    render(
      <ConfirmModal
        isOpen
        title="Confirm action"
        description="Proceed with this operation."
        confirmLabel="Confirm"
        cancelLabel="Cancel"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('closes on Escape key and restores focus on close', () => {
    const onCancel = vi.fn();
    const trigger = document.createElement('button');
    trigger.textContent = 'Trigger';
    document.body.appendChild(trigger);
    trigger.focus();

    const { rerender } = render(
      <ConfirmModal
        isOpen
        title="Discard changes"
        description="Unsaved edits will be lost."
        confirmLabel="Discard"
        cancelLabel="Stay"
        onConfirm={vi.fn()}
        onCancel={onCancel}
      />,
    );

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onCancel).toHaveBeenCalledTimes(1);

    rerender(
      <ConfirmModal
        isOpen={false}
        title="Discard changes"
        description="Unsaved edits will be lost."
        confirmLabel="Discard"
        cancelLabel="Stay"
        onConfirm={vi.fn()}
        onCancel={onCancel}
      />,
    );

    expect(document.activeElement).toBe(trigger);
    trigger.remove();
  });
});
