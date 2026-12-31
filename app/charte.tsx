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
import { charterRules } from '../data/enhancements';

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
