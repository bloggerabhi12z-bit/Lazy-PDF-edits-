import { useRef, type MouseEvent, type PointerEvent } from "react";

export function useEditorTouchAction(action: () => void) {
  const touch = useRef<{ id: number; x: number; y: number } | null>(null);
  const skipClick = useRef(false);

  function onPointerDown(event: PointerEvent<HTMLButtonElement>) {
    skipClick.current = false;
    touch.current = event.pointerType === "touch" && event.isPrimary
      ? { id: event.pointerId, x: event.clientX, y: event.clientY }
      : null;
  }

  function onPointerUp(event: PointerEvent<HTMLButtonElement>) {
    const start = touch.current;
    if (!start || start.id !== event.pointerId) return;
    touch.current = null;
    if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > 10) return;
    if (!event.currentTarget.contains(document.elementFromPoint(event.clientX, event.clientY))) return;

    // Touch browsers can skip the synthesized click on the first tap after a drag.
    skipClick.current = true;
    action();
  }

  function onClick(event: MouseEvent<HTMLButtonElement>) {
    const alreadyHandled = skipClick.current && event.detail > 0;
    skipClick.current = false;
    if (!alreadyHandled) action();
  }

  return {
    onPointerDown,
    onPointerUp,
    onPointerCancel: () => { touch.current = null; },
    onClick,
  };
}
