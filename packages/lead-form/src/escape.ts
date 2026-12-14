/** Escape a value for Telegram's HTML parse mode (only & < > are special). */
export function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Cut escaped text to at most `max` chars without splitting an entity; adds an ellipsis when cut. */
export function truncateEscaped(escaped: string, max: number): string {
  if (escaped.length <= max) return escaped;
  if (max <= 1) return "…".slice(0, Math.max(0, max));
  let cut = escaped.slice(0, max - 1);
  // Do not leave half of a UTF-16 surrogate pair at the cut.
  if (/[\uD800-\uDBFF]$/.test(cut)) cut = cut.slice(0, -1);
  const amp = cut.lastIndexOf("&");
  if (amp !== -1 && !cut.slice(amp).includes(";")) cut = cut.slice(0, amp);
  return `${cut}…`;
}
