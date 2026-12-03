// Remembers whether the visitor paused the orbit. Storage can be missing or blocked (private browsing,
// disabled storage), so every call is guarded and the pause still works for the current page.

export const ORBIT_PAUSE_KEY = 'orbit-paused';

export function readOrbitPaused(storage: Pick<Storage, 'getItem'> | null): boolean {
  try {
    return storage?.getItem(ORBIT_PAUSE_KEY) === '1';
  } catch {
    return false;
  }
}

export function writeOrbitPaused(storage: Pick<Storage, 'setItem' | 'removeItem'> | null, paused: boolean): void {
  try {
    if (paused) storage?.setItem(ORBIT_PAUSE_KEY, '1');
    else storage?.removeItem(ORBIT_PAUSE_KEY);
  } catch {
    // The choice still applies to this page; it just won't be remembered.
  }
}
