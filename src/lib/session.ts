/* What a page remembers until its tab closes. Storage can be blocked, and then nothing is
   remembered and the page still works. */
export function keep(key: string, value: string) {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    // Blocked.
  }
}
export function kept(key: string) {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}
export function drop(key: string) {
  try {
    sessionStorage.removeItem(key);
  } catch {
    // Blocked.
  }
}
