import { useEffect, useState, type Dispatch, type SetStateAction } from "react";

/**
 * Writes (or removes, when `text` is `null`) one localStorage value. Browsers
 * that block or fill up storage are ignored: the app keeps working for the
 * visit, the value is simply not remembered for next time.
 */
export function writeStoredValue(key: string, text: string | null): void {
  try {
    if (text === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, text);
  } catch {
    // Storage unavailable: the value lasts for this visit only.
  }
}

/**
 * React state that is mirrored to localStorage under `key`.
 *
 * - `read` produces the starting value and runs once (lazily, on mount).
 * - `write` turns the value back into the stored text, or returns `null` to
 *   remove the key.
 *
 * Pass module-level functions for `read` and `write`: they are effect
 * dependencies, so inline closures would re-save the value on every render.
 */
export function useLocalStorage<T>(
  key: string,
  read: () => T,
  write: (value: T) => string | null,
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(read);

  useEffect(() => {
    writeStoredValue(key, write(value));
  }, [key, value, write]);

  return [value, setValue];
}
