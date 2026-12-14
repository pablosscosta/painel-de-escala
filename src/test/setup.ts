import '@testing-library/jest-dom/vitest';
import { fakeMatchMedia, resetViewport } from './matchMedia';

// jsdom does not implement scrolling; tests that need it spy on these no-ops.
Element.prototype.scrollIntoView = () => undefined;
window.scrollTo = () => undefined;

// Tests start on a computer-sized viewport; phone tests call setViewportWidth(360).
window.matchMedia = fakeMatchMedia;

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
  resetViewport();
});
