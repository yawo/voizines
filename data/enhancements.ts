export type Place = {
  id: string;
  name: string;
  category: string;
  distanceBand: string;
  tags: string[];
  recommendedBy: string;
  note: string;
  coordinates?: { latitude: number; longitude: number };
};

export const places: Place[] = [
  {
    id: 'cafe-tilleuls',
    coordinates: { latitude: 48.8566, longitude: 2.3522 },
    name: 'Café des Tilleuls',
    category: 'Café',
    distanceBand: 'à 6 min',
    tags: ['Table à langer', 'Poussette OK', 'Allaitement bienvenu'],
    recommendedBy: 'Sarah',
    note: 'Ils gardent la table du fond pour les poussettes le matin.',
  },
  {
    id: 'parc',
    coordinates: { latitude: 48.858, longitude: 2.354 },
    name: 'Parc de la médiathèque',
    category: 'Parc',
    distanceBand: 'à 9 min',
    tags: ['Ombre', 'Bancs', 'Sans marches'],
    recommendedBy: 'Nadia',
    note: 'Le tour complet fait 20 minutes, parfait pour une sieste poussette.',
  },
  {
    id: 'mediatheque',
    coordinates: { latitude: 48.8552, longitude: 2.3505 },
    name: 'Médiathèque, bébés lecteurs',
    category: 'Sortie bébé',
    distanceBand: 'à 7 min',
    tags: ['Gratuit', 'Mercredi 10h', 'Tapis bébé'],
    recommendedBy: 'Inès',
    note: 'Arriver 10 minutes en avance, ça se remplit vite.',
  },
  {
    id: 'pharmacie',
    coordinates: { latitude: 48.8571, longitude: 2.351 },
    name: 'Pharmacie du Centre',
    category: 'Pratique',
    distanceBand: 'à 5 min',
    tags: ['Location tire-lait', 'Pèse-bébé', 'Conseil allaitement'],
    recommendedBy: 'Marie',
    note: 'Équipe douce, elles prennent le temps même quand il y a du monde.',
  },
  {
    id: 'pmi',
    name: 'PMI du quartier',
    category: 'Pratique',
    distanceBand: 'à 11 min',
    tags: ['Pesée', 'Sage-femme', 'Sans avance de frais'],
    recommendedBy: 'Le cercle',
    note: 'Permanence pesée le mardi matin, sans rendez-vous.',
  },
  {
    id: 'marche',
    name: 'Marché du jeudi',
    category: 'Courses',
    distanceBand: 'à 8 min',
    tags: ['Producteurs', 'Drive possible', 'Poussette OK tôt'],
    recommendedBy: 'Léa',
    note: 'Avant 10h, les allées sont encore praticables en poussette.',
  },
];

export const ateliers = [
  {
    id: 'pilates',
    title: 'Pilates poussette',
    when: 'Samedi 10h30, 45 min',
    price: '18 €',
    placesLeft: 2,
    host: 'Sarah, prof du quartier',
  },
  {
    id: 'journaling',
    title: 'Café journaling entre mamans',
    when: 'Mardi 14h, 1h',
    price: '12 €',
    placesLeft: 4,
    host: 'Animé par une maman du cercle',
  },
  {
    id: 'portage',
    title: 'Découvrir le portage physiologique',
    when: 'Vendredi 10h, 1h30',
    price: '25 €',
    placesLeft: 0,
    host: 'Monitrice certifiée du quartier',
  },
];

export const charterRules = [
  {
    title: 'Bienveillance, toujours',
    body: 'Pas de jugement sur l’allaitement, le sommeil, la reprise du travail ou la façon de faire. On partage, on ne corrige pas.',
  },
  {
    title: 'Ce qui se dit ici reste ici',
    body: 'Les confidences du cercle ne sortent pas du cercle. Pas de captures d’écran, pas de récits à l’extérieur.',
  },
  {
    title: 'Pas de conseils médicaux',
    body: 'On peut raconter son expérience, jamais diagnostiquer. Pour la santé, on oriente vers une sage-femme, la PMI ou un médecin.',
  },
  {
    title: 'Zéro pression',
    body: 'Ne pas venir, ne pas répondre, mettre en pause : tout est OK, sans justification.',
  },
  {
    title: 'Entraide entre connues',
    body: 'On aide des voisines déjà rencontrées au rituel. Pas de garde d’enfant via l’app.',
  },
];

export const thanksPresets = [
  'Merci, tu m’as sauvée',
  'Merci pour le coup de main',
  'Merci, ça m’a fait souffler',
  'À charge de revanche',
];

export const hostChecklist = [
  'Confirmer le point de rendez-vous la veille',
  'Vérifier la météo et le plan B café',
  'Accueillir chaque maman par son prénom',
  'Présenter les nouvelles au groupe',
  'Attendre 10 minutes les retardataires, sans stress',
  'Terminer en demandant : tu as pu souffler ?',
];
