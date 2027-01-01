import React from 'react';
import { useRouter } from 'expo-router';
import {
  Body,
  Card,
  H1,
  H2,
  PrimaryButton,
  Screen,
  SecondaryButton,
} from '../components/ui';
const charterRules = [
  { title: 'Bienveillance, toujours', body: 'Pas de jugement sur l’allaitement, le sommeil, la reprise du travail ou la façon de faire. On partage, on ne corrige pas.' },
  { title: 'Ce qui se dit ici reste ici', body: 'Les confidences du cercle ne sortent pas du cercle. Pas de captures d’écran, pas de récits à l’extérieur.' },
  { title: 'Pas de conseils médicaux', body: 'On peut raconter son expérience, jamais diagnostiquer. Pour la santé, on oriente vers une sage-femme, la PMI ou un médecin.' },
  { title: 'Zéro pression', body: 'Ne pas venir, ne pas répondre, mettre en pause : tout est OK, sans justification.' },
  { title: 'Entraide entre connues', body: 'On aide des voisines déjà rencontrées au rituel. Pas de garde d’enfant via l’app.' },
];

export default function Charte() {
  const router = useRouter();
  return (
    <Screen>
      <SecondaryButton label="Retour" onPress={() => router.back()} />
      <H1>La charte du cercle</H1>
      <Body muted>
        Cinq règles simples. C’est elles qui rendent le cercle différent d’un
        groupe WhatsApp.
      </Body>
      {charterRules.map((rule) => (
        <Card key={rule.title}>
          <H2>{rule.title}</H2>
          <Body>{rule.body}</Body>
        </Card>
      ))}
      <Card>
        <H2>Si quelque chose te met mal à l’aise</H2>
        <Body>
          Signale en deux taps depuis un profil. Une vraie personne lit chaque
          signalement sous 24h. Tu peux aussi bloquer, sans que l’autre soit
          prévenue.
        </Body>
        <Body muted>
          Si tu traverses un moment très difficile, parle-en à ta sage-femme,
          à la PMI ou à un professionnel de santé. Le cercle soutient, il ne
          soigne pas.
        </Body>
      </Card>
      <PrimaryButton
        label="J’ai compris, je joue le jeu"
        onPress={() => router.back()}
      />
    </Screen>
  );
}
