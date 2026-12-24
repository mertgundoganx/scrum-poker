/**
 * Class names the room's parts share: fields, buttons, menu rows.
 */

// A story on one line, cut short with an ellipsis. Clipped sideways only (not `truncate`, which
// hides overflow both ways): a link's taller tap area (linkify) still takes touches above and below.
export const STORY_LINE = 'overflow-x-clip text-ellipsis whitespace-nowrap';

// Header buttons: 40px touch targets on phones, compact from sm.
export const HDR_BTN =
  'h-10 sm:h-9 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700/70 bg-white dark:bg-slate-800/50 ' +
  'text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 ' +
  'transition-colors cursor-pointer shrink-0';

// A text field (the focus ring and the invalid border come from .input-glow).
export const FIELD = 'input-glow bg-white dark:bg-slate-950 border text-slate-900 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none';

export const FIELD_EDGE = 'border-slate-300 dark:border-slate-700';

// Secondary buttons: the site's white button with a hairline edge (globals.css).
export const OUTLINE_BTN = 'btn-secondary';

// A toggle that is on (the chat open, a picker open): tinted with the accent, never filled dark.
export const ACTIVE_BTN = 'border-accent-300! dark:border-accent-500/50! bg-accent-50! dark:bg-accent-500/15! text-accent-700! dark:text-accent-300!';

// Menu rows: the chosen one in ink on grey, its check in red.
export const MENU_ON = 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-semibold';

export const MENU_OFF = 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800';

export const MENU_CHECK = 'shrink-0 text-accent-600 dark:text-accent-400';

// Small icon buttons' hover: ink on grey.
export const ICON_HOVER = 'hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800';

// Secondary per-card actions: always visible (dimmed) on touch / small screens; on hover or keyboard focus elsewhere.
export const TOUCH_REVEAL =
  'opacity-80 sm:pointer-fine:opacity-0 sm:pointer-fine:group-hover:opacity-100 sm:pointer-fine:group-focus-within:opacity-100 focus-visible:opacity-100';

// Small icon buttons (timer, seat actions): 40×40 to touch on phones, compact from sm.
export const ICON_BTN = 'w-10 h-10 sm:w-8 sm:h-8 rounded-lg';

// A queued story's buttons: 40px on phones, small beside the text from sm.
export const QUEUE_BTN = 'w-10 h-10 sm:w-7 sm:h-8 shrink-0 rounded-lg flex items-center justify-center text-slate-500 dark:text-slate-400';

// Small upper-case labels: Chinese has no letter case, and the extra spacing only smudges it.
export const ZH_TRACKING = '[&:lang(zh)]:tracking-normal';

// The .eyebrow labels of the room (a global class, so `!` to win over it).
export const ZH_EYEBROWS = '[&_.eyebrow:lang(zh)]:tracking-normal!';

export const QUEUE_MENU_ITEM =
  'w-full h-10 flex items-center gap-2.5 px-3 text-sm text-start text-slate-700 dark:text-slate-200 transition-colors -outline-offset-2! ' +
  'hover:bg-slate-100 dark:hover:bg-slate-800 aria-disabled:opacity-40 aria-disabled:hover:bg-transparent aria-disabled:cursor-default';
