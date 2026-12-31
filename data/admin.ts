export type Candidate = {
  id: string;
  firstName: string;
  neighbourhood: string;
  babyAgeBand: string;
  source: string;
  verified: boolean;
  waitingDays: number;
  need: string;
};

export type AdminCircle = {
  id: string;
  name: string;
  neighbourhood: string;
  ageBand: string;
  hostName: string;
  members: string[];
  ritualLabel: string;
  rsvpYes: number;
  showedUp: number;
  repeatRate: number;
  helpExchanges: number;
  soufflerYes: number;
  soufflerTotal: number;
  payIntentRate: number;
};

export const initialCandidates: Candidate[] = [
  { id: 'c1', firstName: 'Awa', neighbourhood: 'Centre', babyAgeBand: '4-6 mois', source: 'PMI', verified: true, waitingDays: 6, need: 'Marcher et parler' },
  { id: 'c2', firstName: 'Chloé', neighbourhood: 'Centre', babyAgeBand: '4-6 mois', source: 'Pharmacie', verified: true, waitingDays: 5, need: 'Souffler une heure' },
  { id: 'c3', firstName: 'Fatou', neighbourhood: 'Centre', babyAgeBand: '7-12 mois', source: 'Café partenaire', verified: true, waitingDays: 9, need: 'Un coup de main concret' },
  { id: 'c4', firstName: 'Emma', neighbourhood: 'Centre', babyAgeBand: '4-6 mois', source: 'Instagram local', verified: false, waitingDays: 2, need: 'Juste ne plus être seule' },
  { id: 'c5', firstName: 'Jade', neighbourhood: 'Centre', babyAgeBand: '7-12 mois', source: 'PMI', verified: true, waitingDays: 12, need: 'Des réponses sans jugement' },
  { id: 'c6', firstName: 'Lina', neighbourhood: 'Centre', babyAgeBand: '4-6 mois', source: 'Café partenaire', verified: true, waitingDays: 4, need: 'Marcher et parler' },
  { id: 'c7', firstName: 'Nora', neighbourhood: 'Centre', babyAgeBand: '7-12 mois', source: 'Pharmacie', verified: true, waitingDays: 15, need: 'Souffler une heure' },
  { id: 'c8', firstName: 'Rose', neighbourhood: 'Centre', babyAgeBand: '4-6 mois', source: 'PMI', verified: true, waitingDays: 3, need: 'Marcher et parler' },
  { id: 'c9', firstName: 'Mia', neighbourhood: 'Gare', babyAgeBand: '0-3 mois', source: 'PMI', verified: true, waitingDays: 8, need: 'Juste ne plus être seule' },
  { id: 'c10', firstName: 'Zoé', neighbourhood: 'Gare', babyAgeBand: '0-3 mois', source: 'Sage-femme', verified: true, waitingDays: 7, need: 'Des réponses sans jugement' },
  { id: 'c11', firstName: 'Anna', neighbourhood: 'Gare', babyAgeBand: '4-6 mois', source: 'Pharmacie', verified: true, waitingDays: 11, need: 'Marcher et parler' },
  { id: 'c12', firstName: 'Sara', neighbourhood: 'Gare', babyAgeBand: '0-3 mois', source: 'Instagram local', verified: false, waitingDays: 1, need: 'Souffler une heure' },
  { id: 'c13', firstName: 'Eve', neighbourhood: 'Gare', babyAgeBand: '4-6 mois', source: 'Café partenaire', verified: true, waitingDays: 16, need: 'Un coup de main concret' },
  { id: 'c14', firstName: 'Liv', neighbourhood: 'Parc', babyAgeBand: '13-18 mois', source: 'Médiathèque', verified: true, waitingDays: 10, need: 'Marcher et parler' },
  { id: 'c15', firstName: 'Tess', neighbourhood: 'Parc', babyAgeBand: '7-12 mois', source: 'PMI', verified: true, waitingDays: 6, need: 'Souffler une heure' },
  { id: 'c16', firstName: 'Maya', neighbourhood: 'Parc', babyAgeBand: '13-18 mois', source: 'Café partenaire', verified: true, waitingDays: 13, need: 'Un coup de main concret' },
  { id: 'c17', firstName: 'Iris', neighbourhood: 'Parc', babyAgeBand: '7-12 mois', source: 'Instagram local', verified: false, waitingDays: 2, need: 'Juste ne plus être seule' },
];

export const initialCircles: AdminCircle[] = [
  {
    id: 'circle-centre',
    name: 'Les Voisines du Centre',
    neighbourhood: 'Centre',
    ageBand: '4-9 mois',
    hostName: 'Nadia',
    members: ['Léa', 'Nadia', 'Sarah', 'Inès', 'Marie', 'Pauline', 'Camille'],
    ritualLabel: 'Jeudi 10h, balade poussette',
    rsvpYes: 6,
    showedUp: 5,
    repeatRate: 71,
    helpExchanges: 4,
    soufflerYes: 4,
    soufflerTotal: 5,
    payIntentRate: 29,
  },
  {
    id: 'circle-gare',
    name: 'Les Voisines de la Gare',
    neighbourhood: 'Gare',
    ageBand: '0-6 mois',
    hostName: 'Julie',
    members: ['Julie', 'Manon', 'Aïcha', 'Clara', 'Beth', 'Sofia'],
    ritualLabel: 'Mardi 10h30, café poussette',
    rsvpYes: 5,
    showedUp: 2,
    repeatRate: 33,
    helpExchanges: 1,
    soufflerYes: 1,
    soufflerTotal: 2,
    payIntentRate: 17,
  },
];

export const thresholds = {
  showUpRate: 60,
  repeatRate: 50,
  helpPerCircle: 3,
  soufflerRate: 30,
  payIntentRate: 20,
};
