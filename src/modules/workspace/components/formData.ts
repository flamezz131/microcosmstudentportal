/** Small readers for the named fields of a form. */
export const text = (f: FormData, name: string) => String(f.get(name) ?? "").trim();
export const orNull = (f: FormData, name: string) => text(f, name) || null;
const split = (f: FormData, name: string, by: string) =>
  text(f, name)
    .split(by)
    .map((x) => x.trim())
    .filter(Boolean);
export const lines = (f: FormData, name: string) => split(f, name, "\n");
export const commas = (f: FormData, name: string) => split(f, name, ",");
