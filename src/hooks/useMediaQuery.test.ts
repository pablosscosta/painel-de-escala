import { act, renderHook } from '@testing-library/react';
import { setViewportWidth } from '../test/matchMedia';
import { useMediaQuery } from './useMediaQuery';

describe('useMediaQuery', () => {
  it('tells whether the query matches the current width', () => {
    setViewportWidth(360);
    const { result } = renderHook(() => useMediaQuery('(min-width: 60rem)'));

    expect(result.current).toBe(false);
  });

  it('updates when the width crosses the breakpoint and back', () => {
    setViewportWidth(959);
    const { result } = renderHook(() => useMediaQuery('(min-width: 60rem)'));

    act(() => {
      setViewportWidth(960);
    });
    expect(result.current).toBe(true);

    act(() => {
      setViewportWidth(768);
    });
    expect(result.current).toBe(false);
  });
});
