/**
 * One small signal shared by every screen that reads from the server: after something is saved,
 * dataChanged() is called and the screens that are open load their data again.
 */
let version = 0;
const listeners = new Set<() => void>();

export function dataChanged(): void {
  version += 1;
  listeners.forEach((l) => l());
}
export const dataVersion = (): number => version;
export function onDataChanged(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
