import { useEffect, useState } from 'react';
import { nowInSaoPaulo, type LocalMoment } from '../lib/now';

// The schedule works in minutes, so checking the clock every 30 s keeps the card at most half a
// minute behind without re-rendering every second.
const REFRESH_MS = 30_000;

export function useNowInSaoPaulo(): LocalMoment {
  const [now, setNow] = useState(() => nowInSaoPaulo(new Date()));

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(nowInSaoPaulo(new Date()));
    }, REFRESH_MS);
    return () => {
      clearInterval(timer);
    };
  }, []);

  return now;
}
