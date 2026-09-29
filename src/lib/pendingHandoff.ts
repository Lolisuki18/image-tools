export type PendingHandoff = {
  files: File[];
  suggestedToolSlug: string;
};

let pending: PendingHandoff | null = null;

export function setPendingHandoff(payload: PendingHandoff) {
  pending = payload;
}

export function consumePendingHandoff(expectedSlug: string): PendingHandoff | null {
  if (!pending || pending.suggestedToolSlug !== expectedSlug) return null;
  const result = pending;
  pending = null;
  return result;
}
