import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  type ComponentPropsWithRef,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type SyntheticEvent,
} from 'react';
import { cx } from '../../utils/cx.js';
import { mergeRefs } from '../../utils/mergeRefs.js';
import { Button } from '../Button/Button.js';
import './Dialog.css';

export interface DialogProps
  extends Omit<ComponentPropsWithRef<'dialog'>, 'open' | 'title' | 'onClose' | 'onCancel'> {
  /** Whether the dialog is open. The parent owns this state. */
  open: boolean;
  /** Called when the user asks to close (Escape, close button, backdrop click). */
  onClose: () => void;
  /** Heading, also used as the dialog's accessible name. */
  title: string;
  /** Optional supporting text, read after the title. */
  description?: string;
  children?: ReactNode;
  /** Close when clicking outside the dialog. Default true. */
  closeOnBackdropClick?: boolean;
  /** Accessible label for the close button. Default "Close". */
  closeLabel?: string;
}

export function Dialog({
  ref,
  open,
  onClose,
  title,
  description,
  children,
  closeOnBackdropClick = true,
  closeLabel = 'Close',
  className,
  ...rest
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const combinedRef = useMemo(() => mergeRefs(dialogRef, ref), [ref]);
  const titleId = useId();
  const descriptionId = useId();

  // element that had focus before opening, to return focus to it later
  const returnFocusRef = useRef<HTMLElement | null>(null);
  // where the current click started (see handleClick)
  const pointerDownOnBackdrop = useRef(false);

  // 1. The `open` prop drives the native dialog
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      returnFocusRef.current = document.activeElement as HTMLElement | null;
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // 2. After closing, return focus to the trigger if it's still lost inside the dialog
  useEffect(() => {
    if (open) return;
    const trigger = returnFocusRef.current;
    const active = document.activeElement;
    const focusIsLost =
      active === document.body || active === null || dialogRef.current?.contains(active);
    if (trigger && focusIsLost) trigger.focus();
    returnFocusRef.current = null;
  }, [open]);

  // 3. Escape key: stop the browser closing it, and let the parent decide
  const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault();
    onClose();
  };

  // 4. Closed by something else (e.g. a <form method="dialog">): tell the parent
  const handleNativeClose = () => {
    if (open) onClose();
  };

  // 5. Backdrop click: only if the press started AND ended on the backdrop
  const handlePointerDown = (event: PointerEvent<HTMLDialogElement>) => {
    pointerDownOnBackdrop.current = event.target === event.currentTarget;
  };
  const handleClick = (event: MouseEvent<HTMLDialogElement>) => {
    const endedOnBackdrop = event.target === event.currentTarget;
    if (closeOnBackdropClick && pointerDownOnBackdrop.current && endedOnBackdrop) {
      onClose();
    }
    pointerDownOnBackdrop.current = false;
  };

  return (
    <dialog
      {...rest}
      ref={combinedRef}
      className={cx('ui-dialog', className)}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={handleCancel}
      onClose={handleNativeClose}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
    >
      <div className="ui-dialog__panel">
        <header className="ui-dialog__header">
          <h2 id={titleId} className="ui-dialog__title">
            {title}
          </h2>
          <Button
            variant="ghost"
            size="sm"
            aria-label={closeLabel}
            className="ui-dialog__close"
            onClick={onClose}
          >
            <span aria-hidden="true">×</span>
          </Button>
        </header>

        {description && (
          <p id={descriptionId} className="ui-dialog__description">
            {description}
          </p>
        )}

        <div className="ui-dialog__body">{children}</div>
      </div>
    </dialog>
  );
}