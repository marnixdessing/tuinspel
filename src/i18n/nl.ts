import type { MinigameKey } from '../config/rounds';
import type { Season } from '../config/seasons';

export const NAME = 'Marko';

export interface SeasonText {
  title: string;
  start: string[];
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
      end: ['Gelukt! De groenten zijn weer fris.'],
    },
    herfst: {
      title: 'Herfst',
      start: [
        'Het is herfst en de zaden zijn rijp! Oogst alle rijpe planten. De groene zijn nog niet klaar.',
      ],
      end: ['Wat een oogst! En de bollen zitten veilig in de grond.'],
    },
    winter: {
      title: 'Winter',
      start: ['Het sneeuwt! De vogels hebben het koud. Maak de grond sneeuwvrij en hang het vogelhuisje op.'],
      end: ['Kijk, de vogels zijn blij!'],
    },
    lente: {
      title: 'Lente',
      start: ['De boom is veel te groot geworden! Tijd om hem om te hakken. Tik precies op het juiste moment.'],
      end: ['Daar gaat hij! Mooi gedaan.'],
    },
  } satisfies Record<Season, SeasonText>,
  minigame: {
    notRipe: 'Nog niet rijp!',
    dragFeeder: 'Sleep het vogelhuisje naar de paal.',
    // Said before a minigame that follows another in the same round.
    intro: {
      bulbs: ['Wat een maïs! Nu nog de bloembollen erin, dan bloeit het in de lente. Pas op voor het edelhert, dat lust ze ook!'],
    } as Partial<Record<MinigameKey, string[]>>,
    miss: 'Bijna!',
    chaseDeer: 'Wegwezen!',
  },
  hints: {
    water: 'Sleep de gieter naar een plant en houd hem even vast.',
    harvest: 'Tik snel op de rijpe maïs als hij opduikt.',
    bulbs: 'Sleep de bollen in de grond. Tik op het hert om het weg te jagen.',
    sieve: 'Schud je telefoon of veeg de zeef heen en weer.',
    feeder: 'Veeg de sneeuw weg met je vinger.',
    tree: 'Tik als het streepje in het groene vak staat.',
  } satisfies Record<MinigameKey, string>,
  roundLabel: (n: number, total: number) => `Ronde ${n} van ${total}`,
  roundEnd: {
    done: 'Deze ronde is klaar!',
    present: 'Open een cadeau.',
    passwordHint: 'In het cadeau zit een wachtwoord. Typ het hier om verder te gaan.',
    placeholder: 'wachtwoord',
    wrong: 'Dat is niet het goede wachtwoord.',
    wait: 'Neem rustig de tijd om uit te pakken. Klaar voor het volgende seizoen?',
    waitLast: 'Neem rustig de tijd om uit te pakken.',
    next: 'Start volgende ronde',
    last: 'Verder',
  },
  final: {
    title: 'Fijne feestdagen!',
    lines: ['De tuin is weer in orde! Bedankt voor je hulp. Fijne feestdagen!'],
    again: 'Opnieuw spelen',
    minigames: 'Minispellen',
  },
  menu: {
    title: 'Minispellen',
    back: 'Terug',
    done: ['Goed gedaan!'],
    games: {
      water: 'Water geven',
      harvest: 'Oogsten',
      bulbs: 'Bloembollen',
      sieve: 'Zeven',
      feeder: 'Sneeuw en vogelhuisje',
      tree: 'Boom hakken',
    } satisfies Record<MinigameKey, string>,
  },
  rotate: 'Draai je telefoon',
};
