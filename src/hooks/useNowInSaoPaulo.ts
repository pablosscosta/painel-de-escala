import { useEffect, useState } from 'react';
import { nowInSaoPaulo, type LocalMoment } from '../lib/now';

// The schedule works in minutes, so checking the clock every 30 s keeps the card at most half a
// minute behind without re-rendering every second.
const REFRESH_MS = 30_000;

export function useNowInSaoPaulo(): LocalMoment {
  const [now, setNow] = useState(() => nowInSaoPaulo(new Date()));

  useEffect(() => {
    const refresh = () => {
      setNow(nowInSaoPaulo(new Date()));
    };
    // Phones freeze timers in background tabs; catch up as soon as the page is visible again.
    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') {
        refresh();
      }
    };
    const timer = setInterval(refresh, REFRESH_MS);
    document.addEventListener('visibilitychange', refreshWhenVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refreshWhenVisible);
    };
  }, []);

  return now;
}
