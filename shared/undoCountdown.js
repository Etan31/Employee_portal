export const UNDO_SECONDS = Object.freeze([3, 5, 10, 20]);
export const DEFAULT_UNDO_SECONDS = 5;

export function isUndoRevision(value) {
  return Number.isSafeInteger(value) && value >= 0 && value <= 2147483647;
}

export function readUndoCountdown(profile) {
  return {
    seconds: UNDO_SECONDS.includes(profile?.undo_seconds) ? profile.undo_seconds : DEFAULT_UNDO_SECONDS,
    revision: isUndoRevision(profile?.undo_revision) ? profile.undo_revision : 0,
  };
}
