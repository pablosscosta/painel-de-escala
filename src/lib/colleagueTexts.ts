// Texts of the colleagues lines (docs/specs/0005 and 0006).

// Shown instead of the lines when colegas.json is invalid; the errors go to the console.
export const COLLEAGUES_ERROR = 'Não consegui carregar quem trabalha com você.';

export interface LinesText {
  working: string;
  noneWorking: string;
  off: string;
  noneOff: string;
}

// The Hoje line: the highlighted day is always a work day, so the texts say which day it is
// ("hoje", "amanhã", "na quarta, 16/12").
export function highlightedDayText(dayInSentence: string): LinesText {
  return {
    working: `Quem trabalha com você ${dayInSentence}`,
    noneWorking: `Ninguém mais trabalha ${dayInSentence}.`,
    off: `Quem está de folga ${dayInSentence}`,
    noneOff: `Ninguém de folga ${dayInSentence}.`,
  };
}

// A day picked in Semana or Mês, where the date is already right above the lines. On her day off
// she is not listed: "também" is what includes her.
export function pickedDayText(worksThatDay: boolean): LinesText {
  return worksThatDay
    ? {
        working: 'Quem trabalha com você',
        noneWorking: 'Ninguém mais trabalha nesse dia.',
        off: 'Quem está de folga',
        noneOff: 'Ninguém de folga nesse dia.',
      }
    : {
        working: 'Quem trabalha',
        noneWorking: 'Ninguém trabalha nesse dia.',
        off: 'Quem também está de folga',
        noneOff: 'Ninguém mais está de folga nesse dia.',
      };
}
