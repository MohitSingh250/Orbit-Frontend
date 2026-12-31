import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import useSheet from "../../hooks/useSheet";

const SIZES = { sm: "sm:max-w-[420px]", md: "sm:max-w-[540px]", lg: "sm:max-w-[760px]" };
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]';

/** A dialog in the middle of the screen, or a sheet from the bottom on phones. Escape and the backdrop close it, on phones also a swipe down at its heading. A `calm` one does not start in its first field. */
export default function Modal({ open, onClose, title, description, size = "md", footer, children, bodyClassName = "p-5 sm:p-6", calm = false, ...rest }) {
  const panel = useRef(null);
  const close = useRef(onClose);
  const id = useId();
  close.current = onClose;
  const drag = useSheet(panel, () => close.current?.());

  useEffect(() => {
    if (!open) return undefined;
    const before = document.activeElement;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    if (!panel.current.contains(document.activeElement)) ((!calm && panel.current.querySelector("[autofocus], input, textarea, select")) || panel.current).focus();

    const onKey = (e) => {
      if ([...document.querySelectorAll('[aria-modal="true"]')].at(-1) !== panel.current) return; // Another dialog lies on top of this one
      if (e.key === "Escape") {
        e.stopPropagation();
        close.current?.();
      }
      if (e.key !== "Tab") return;
      const items = [...panel.current.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent);
      const edge = e.shiftKey ? items[0] : items[items.length - 1];
      if (items.length && (document.activeElement === edge || !panel.current.contains(document.activeElement))) {
        e.preventDefault();
        (e.shiftKey ? items[items.length - 1] : items[0]).focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      before?.focus?.();
    };
  }, [open, calm]);

  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-6">
      <div className="animate-fade absolute inset-0 bg-overlay" onClick={() => onClose?.()} />
      <div
        ref={panel} role="dialog" aria-modal="true" aria-labelledby={title ? id : undefined} tabIndex={-1} {...rest}
        className={`animate-sheet relative flex flex-col w-full max-h-[90dvh] sm:max-h-[84dvh] ${SIZES[size]} bg-surface text-ink border border-line rounded-t-modal sm:rounded-modal shadow-modal outline-none`}
      >
        {title && (
          <div {...drag} className="relative flex items-start gap-4 px-5 sm:px-6 pt-6 sm:pt-5 pb-4 border-b border-line-soft max-sm:touch-none">
            <i aria-hidden="true" className="sheet-grip sm:hidden absolute inset-x-0 top-2" />
            <div className="flex-1 min-w-0">
              <h2 id={id} className="text-lg leading-snug">{title}</h2>
              {description && <p className="mt-1 text-sm text-muted">{description}</p>}
            </div>
            <button type="button" onClick={() => onClose?.()} aria-label="Close" className="icon-btn -mr-2 -mt-1"><X size={18} /></button>
          </div>
        )}
        <div className={`flex-1 min-h-0 overflow-y-auto ${bodyClassName}`}>{children}</div>
        {footer && <div className="flex flex-wrap items-center justify-end gap-2 px-5 sm:px-6 py-4 border-t border-line-soft">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}
