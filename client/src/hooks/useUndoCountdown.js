import { createContext, useContext } from 'react';
import { DEFAULT_UNDO_SECONDS } from '../../../shared/undoCountdown.js';

export const CountdownContext = createContext(null);

// Features offering Undo only need the duration. Editing is scoped to Settings.
export function useUndoSeconds() {
  return useContext(CountdownContext)?.seconds ?? DEFAULT_UNDO_SECONDS;
}

export function useUndoSettings() {
  return useContext(CountdownContext);
}
