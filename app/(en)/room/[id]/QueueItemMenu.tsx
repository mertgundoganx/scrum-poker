/**
 * A queued story's menu on phones: move, edit, remove.
 */

import { useEffect, useEffectEvent, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '@/app/LanguageProvider';
import { IconX, IconChevronDown, IconPencil } from '@/app/icons';
import { ROOM_TEXT } from './roomText';
import { onMenuKeyDown } from '@/app/useFocusTrap';
import { QUEUE_MENU_ITEM } from './styles';

/**
 * A queued story's actions on phones, behind one button. Over the page (a
 * portal: the queue's list scrolls and would cut it off), placed under the
 * button or above it near the bottom of the screen, its end edge at the
 * button's in either direction. A press elsewhere, a scroll or a resize
 * closes it; Escape and Tab close it and give the button its focus back.
 */
export function QueueItemMenu({ anchor, label, first, last, onMove, onEdit, onRemove, onClose }: {
  anchor: HTMLElement;
  label: string;
  first: boolean;
  last: boolean;
  onMove: (by: -1 | 1) => void;
  onEdit: () => void;
  onRemove: () => void;
  onClose: (returnFocus: boolean) => void;
}) {
  const { t, locale } = useLanguage();
  const rt = ROOM_TEXT[locale] ?? ROOM_TEXT.en;
  const ref = useRef<HTMLDivElement>(null);
  const close = useEffectEvent(onClose);
  // Placed before the first paint, then the first item that does something gets the focus. It
  // follows the button when the page or the list scrolls (a fling still running when it opened
  // too), and closes once the button is out of sight.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const list = anchor.closest('ol');
    function place() {
      if (!el) return;
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      const at = anchor.getBoundingClientRect();
      const shown = list?.getBoundingClientRect() ?? { top: 0, bottom: vh };
      if (at.bottom <= Math.max(0, shown.top) || at.top >= Math.min(vh, shown.bottom)) { close(false); return; }
      const rtl = getComputedStyle(anchor).direction === 'rtl';
      const left = Math.min(Math.max(8, rtl ? at.left : at.right - el.offsetWidth), vw - el.offsetWidth - 8);
      const below = at.bottom + 4;
      const top = below + el.offsetHeight <= vh - 8 ? below : Math.max(8, at.top - el.offsetHeight - 4);
      el.style.left = `${left}px`;
      el.style.top = `${top}px`;
    }
    place();
    el.querySelector<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])')?.focus();
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  }, [anchor]);
  useEffect(() => {
    // The button itself toggles the menu with its own click.
    function onPointerDown(e: PointerEvent) {
      if (e.target instanceof Node && (ref.current?.contains(e.target) || anchor.contains(e.target))) return;
      close(false);
    }
    document.addEventListener('pointerdown', onPointerDown, true);
    return () => document.removeEventListener('pointerdown', onPointerDown, true);
  }, [anchor]);

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(true); return; }
    if (e.key === 'Tab') { onClose(true); return; } // Tab goes on from the button
    onMenuKeyDown(e);
  }
  // Items that can't do anything here stay in the menu (and focusable), marked, like the inline buttons.
  const item = (key: string, text: string, icon: React.ReactNode, off: boolean, run: () => void) => (
    <button key={key} type="button" role="menuitem" aria-disabled={off || undefined}
      onClick={() => { if (!off) run(); }} className={QUEUE_MENU_ITEM}>
      {icon}<span className="flex-1 min-w-0">{text}</span>
    </button>
  );
  return createPortal(
    <div ref={ref} role="menu" aria-label={label} onKeyDown={onKeyDown} style={{ left: 0, top: 0 }}
      className="fixed z-[60] w-52 max-w-[calc(100vw-1rem)] glass-strong rounded-xl animate-pop-in py-1">
      {item('up', t.moveUp, <IconChevronDown size={16} className="shrink-0 rotate-180 text-slate-500 dark:text-slate-400" />, first, () => onMove(-1))}
      {item('down', t.moveDown, <IconChevronDown size={16} className="shrink-0 text-slate-500 dark:text-slate-400" />, last, () => onMove(1))}
      {item('edit', t.editStory, <IconPencil size={15} className="shrink-0 text-slate-500 dark:text-slate-400" />, false, onEdit)}
      {item('remove', rt.removeStory, <IconX size={16} className="shrink-0 text-red-500 dark:text-red-400" />, false, onRemove)}
    </div>,
    document.body,
  );
}
