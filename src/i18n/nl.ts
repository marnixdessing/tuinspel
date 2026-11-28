import type { Season } from '../config/seasons';

export const NAME = 'Marko';

export interface SeasonText {
  title: string;
  start: string[];
  hint: string;
  end: string[];
}

export const NL = {
  title: {
    name: `De tuin van ${NAME}`,
    tap: 'Tik om te starten',
    resume: 'Tik om verder te spelen',
    reset: 'Opnieuw begonnen',
  },
  intro: [
    `Hoi! Ik ben ${NAME}, en dit is mijn tuin.`,
    'Er staat dit jaar een hoop te gebeuren. Elk seizoen gaat er iets mis. Help je mee?',
  ],
  seasons: {
    zomer: {
      title: 'Zomer',
      start: ['Oh nee! Het is zo droog dat de groenten slap hangen. Geef ze snel water!'],
      hint: 'Sleep de gieter naar een plant en houd hem even vast.',
      end: ['Gelukt! De groenten zijn weer fris.'],
    },
    herfst: {
      title: 'Herfst',
      start: [
        'Het is herfst en de zaden zijn rijp! Oogst alle rijpe planten. De groene zijn nog niet klaar.',
      ],
      hint: 'Tik snel op de rijpe maïs als hij opduikt.',
      end: ['Wat een oogst! Alles is binnen.'],
    },
    winter: {
      title: 'Winter',
      start: ['Het sneeuwt! De vogels hebben het koud. Maak de grond sneeuwvrij en hang het vogelhuisje op.'],
      hint: 'Veeg de sneeuw weg met je vinger.',
      end: ['Kijk, de vogels zijn blij!'],
    },
    lente: {
      title: 'Lente',
      start: ['De boom is veel te groot geworden! Tijd om hem om te hakken. Tik precies op het juiste moment.'],
      hint: 'Tik als het streepje in het groene vak staat.',
      end: ['Daar gaat hij! Mooi gedaan.'],
    },
  } satisfies Record<Season, SeasonText>,
  minigame: {
    notRipe: 'Nog niet rijp!',
    dragFeeder: 'Sleep het vogelhuisje naar de paal.',
    sieveIntro: ['Wat een maïs! Nu nog de zaadjes schoon zeven, dan is het kaf eruit.'],
    sieveHint: 'Schud je telefoon of veeg de zeef heen en weer.',
    miss: 'Bijna!',
  },
  roundLabel: (n: number, total: number) => `Ronde ${n} van ${total}`,
  roundEnd: {
    done: 'Deze ronde is klaar!',
    present: (n: number) => `Open cadeau nummer ${n}.`,
    wait: 'Neem rustig de tijd om uit te pakken. Klaar voor het volgende seizoen?',
    waitLast: 'Neem rustig de tijd om uit te pakken.',
    next: 'Start volgende ronde',
    last: 'Verder',
  },
  final: {
    title: 'Fijne feestdagen!',
    lines: ['De tuin is weer in orde! Bedankt voor je hulp. Fijne feestdagen!'],
    again: 'Opnieuw spelen',
  },
  rotate: 'Draai je telefoon',
};
