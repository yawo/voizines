export type Member = {
  id: string;
  firstName: string;
  distanceBand: string;
  babyAgeBand: string;
  verified: boolean;
  needs: string[];
  offers: string[];
  thanksCount: number;
  lastThanks?: string;
};

export const circle = {
  name: 'Les Voisines du Centre',
  summary: '7 mamans, bébés de 4 à 9 mois, à moins de 15 min',
};

export const members: Member[] = [
  {
    id: 'lea',
    firstName: 'Léa',
    distanceBand: 'chez toi',
    babyAgeBand: '6 mois',
    verified: true,
    needs: ['Marcher et parler', 'Souffler une heure'],
    offers: ['Une balade à deux', 'Écouter'],
    thanksCount: 2,
  },
  {
    id: 'nadia',
    firstName: 'Nadia',
    distanceBand: 'à 8 min',
    babyAgeBand: '7 mois',
    verified: true,
    needs: ['Marcher et parler', 'Souffler une heure'],
    offers: ['Un repas en trop', 'Écouter'],
    thanksCount: 6,
    lastThanks: 'Merci pour la soupe, tu m’as sauvée mardi.',
  },
  {
    id: 'sarah',
    firstName: 'Sarah',
    distanceBand: 'à 5 min',
    babyAgeBand: '5 mois',
    verified: true,
    needs: ['Des réponses sans jugement'],
    offers: ['Une course au passage'],
    thanksCount: 4,
  },
  {
    id: 'ines',
    firstName: 'Inès',
    distanceBand: 'à 12 min',
    babyAgeBand: '9 mois',
    verified: true,
    needs: ['Un coup de main concret'],
    offers: ['Prêter du matériel'],
    thanksCount: 3,
  },
  {
    id: 'marie',
    firstName: 'Marie',
    distanceBand: 'à 6 min',
    babyAgeBand: '4 mois',
    verified: true,
    needs: ['Juste ne plus être seule'],
    offers: ['Un repas en trop'],
    thanksCount: 1,
  },
];

export const ritual = {
  title: 'Balade poussette',
  when: 'Jeudi 10h',
  duration: '45 min',
  meetingPoint: 'Devant la médiathèque, côté parc',
  planB: 'Plan B café si pluie',
  host: 'Nadia',
  coming: ['Nadia', 'Sarah', 'Inès', 'Marie'],
  practical: [
    'Parcours sans marches',
    'Café avec table à langer à côté',
    'Arrive quand tu peux, on t’attend 10 minutes',
  ],
};

export type HelpPost = {
  id: string;
  author: string;
  kind: 'need' | 'offer';
  category: string;
  text: string;
  before: string;
  expiresIn: string;
};

export const helpPosts: HelpPost[] = [
  {
    id: 'h1',
    author: 'Marie',
    kind: 'need',
    category: 'Course au passage',
    text: 'Quelqu’un passe à la pharmacie avant 18h ?',
    before: 'Aujourd’hui 18h',
    expiresIn: 'Expire dans 31h',
  },
  {
    id: 'h2',
    author: 'Léa',
    kind: 'need',
    category: 'Relais d’une heure',
    text: 'Un relais de 30 min jeudi pour une douche et un café chaud ?',
    before: 'Jeudi après la balade',
    expiresIn: 'Expire dans 44h',
  },
  {
    id: 'h3',
    author: 'Inès',
    kind: 'need',
    category: 'Prêt de matériel',
    text: 'Quelqu’un a un porte-bébé à prêter ce week-end ?',
    before: 'Samedi matin',
    expiresIn: 'Expire dans 48h',
  },
  {
    id: 'h4',
    author: 'Sarah',
    kind: 'offer',
    category: 'Course au passage',
    text: 'Je fais un drive jeudi, je peux prendre 2 ou 3 articles.',
    before: 'Jeudi 17h',
    expiresIn: 'Expire dans 40h',
  },
  {
    id: 'h5',
    author: 'Nadia',
    kind: 'offer',
    category: 'Repas',
    text: 'Soupe en trop ce soir, 2 parts à récupérer.',
    before: 'Ce soir 19h',
    expiresIn: 'Expire dans 12h',
  },
];

export const circlePosts = [
  {
    id: 'p1',
    type: 'Question',
    author: 'Marie',
    text: 'Vous faites comment les jours où bébé ne dort que sur vous ?',
    meta: 'Il y a 2h, expire dans 6 jours',
  },
  {
    id: 'p2',
    type: 'Bon plan du quartier',
    author: 'Sarah',
    text: 'Le café près du parc a installé une table à langer. Enfin.',
    meta: 'Hier, expire dans 5 jours',
  },
];

export const atelier = {
  title: 'Pilates poussette',
  when: 'Samedi 10h30, 45 min',
  price: '18 €',
  places: '6 places, bébé bienvenu',
  host: 'Animé par Sarah, prof du quartier',
  cancellation: 'Annulation gratuite jusqu’à 12h avant',
};
