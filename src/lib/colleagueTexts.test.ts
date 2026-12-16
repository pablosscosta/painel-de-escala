import { highlightedDayText, pickedDayText } from './colleagueTexts';

describe('highlightedDayText', () => {
  it('says which day it is, since the Hoje card can highlight another day', () => {
    expect(highlightedDayText('amanhã')).toEqual({
      working: 'Quem trabalha com você amanhã',
      noneWorking: 'Ninguém mais trabalha amanhã.',
      off: 'Quem está de folga amanhã',
      noneOff: 'Ninguém de folga amanhã.',
    });
  });
});

describe('pickedDayText', () => {
  it('talks about working with her on her workday', () => {
    expect(pickedDayText(true)).toEqual({
      working: 'Quem trabalha com você',
      noneWorking: 'Ninguém mais trabalha nesse dia.',
      off: 'Quem está de folga',
      noneOff: 'Ninguém de folga nesse dia.',
    });
  });

  it('counts her among those off on her day off, without listing her', () => {
    expect(pickedDayText(false)).toEqual({
      working: 'Quem trabalha',
      noneWorking: 'Ninguém trabalha nesse dia.',
      off: 'Quem também está de folga',
      noneOff: 'Ninguém mais está de folga nesse dia.',
    });
  });
});
