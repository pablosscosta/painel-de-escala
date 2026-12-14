// jsdom has no matchMedia. This fake understands `(min-width: Nrem|Npx)`, the only query the app
// uses, and lets tests change the viewport width and notify listeners like a real resize.
// Simpler than a browser on purpose: every change listener runs on every resize, even if its
// query did not flip; useMediaQuery re-reads `matches`, so the result is the same.
const REM_PX = 16;
const DEFAULT_WIDTH = 1280;

let width = DEFAULT_WIDTH;
const listeners = new Set<() => void>();

function matches(query: string): boolean {
  const found = /\(min-width:\s*([\d.]+)(rem|px)\)/.exec(query);
  if (!found) {
    throw new Error(`Fake matchMedia does not understand "${query}".`);
  }
  const [, value = '0', unit] = found;
  const minPx = Number(value) * (unit === 'rem' ? REM_PX : 1);
  return width >= minPx;
}

export function fakeMatchMedia(query: string): MediaQueryList {
  return {
    media: query,
    get matches() {
      return matches(query);
    },
    onchange: null,
    addEventListener: (type: string, listener: () => void) => {
      if (type === 'change') listeners.add(listener);
    },
    removeEventListener: (type: string, listener: () => void) => {
      if (type === 'change') listeners.delete(listener);
    },
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => true,
  } as unknown as MediaQueryList;
}

export function setViewportWidth(px: number): void {
  width = px;
  listeners.forEach((listener) => {
    listener();
  });
}

export function resetViewport(): void {
  width = DEFAULT_WIDTH;
  listeners.clear();
}
