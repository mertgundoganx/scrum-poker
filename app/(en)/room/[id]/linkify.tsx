/**
 * Stories and chat messages with their web addresses and issue keys as links.
 */

// A web address or an issue key (ABC-123), whichever comes first.
export const LINKABLE = /(https?:\/\/[^\s<>"']+)|\b([A-Z][A-Z0-9]+-\d+)\b/g;

/** Text with its web addresses (and, with an issue link pattern, its issue keys) as links. */
export function linkify(text: string, issueUrl: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(LINKABLE)) {
    let label = m[0];
    let href: string;
    if (m[1]) {
      // Punctuation after an address belongs to the sentence.
      label = label.replace(/[.,;:!?)\]]+$/, '');
      href = label;
    } else if (issueUrl) {
      href = issueUrl.replace('{key}', encodeURIComponent(label));
    } else {
      continue;
    }
    if (m.index > last) out.push(text.slice(last, m.index));
    // On touch screens 40px tall to tap: padding on inline text reaches over the lines
    // around it without moving them (STORY_LINE keeps it from being cut off).
    out.push(
      <a key={m.index} href={href} target="_blank" rel="noopener noreferrer nofollow" onClick={e => e.stopPropagation()}
        className="underline decoration-accent-500/60 underline-offset-3 hover:text-accent-700 dark:hover:text-accent-400 hover:decoration-current break-all pointer-coarse:py-[11px]">{label}</a>,
    );
    last = m.index + label.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
