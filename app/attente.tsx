import React from 'react';
import { Share } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Badge,
  Body,
  Card,
  H1,
  H2,
  PrimaryButton,
  Screen,
  SecondaryButton,
} from '../components/ui';
import { ProgressBar } from '../components/enhancements';

export default function Attente() {
  const router = useRouter();

  const invite = async () => {
    await Share.share({
      message:
        'Je rejoins un petit cercle de mamans du quartier, balade poussette chaque semaine et entraide entre voisines. Il manque encore 3 mamans pour former le nôtre, tu viens ? https://voizines.com/?source=invite-voisine',
    });
  };

  return (
    <Screen>
      <Badge label="Cercle en formation" />
      <H1>Ton cercle se forme</H1>
      <Body>
        Il manque encore 3 mamans près de chez toi, avec des bébés du même
        âge. On ne te mettra jamais dans un cercle au hasard pour aller plus
        vite.
      </Body>
      <Card>
        <ProgressBar value={4} total={7} />
        <Body muted>
          Quartier Centre, bébés de 4 à 9 mois, rituel envisagé le jeudi 10h.
        </Body>
      </Card>

      <Card>
        <H2>Ce qui se passe ensuite</H2>
        <Body>1. On complète le cercle, à la main, mamans vérifiées.</Body>
        <Body>2. Tu reçois le prénom de tes voisines et le premier rituel.</Body>
        <Body>3. Vous vous rencontrez en vrai. L’entraide démarre après.</Body>
      </Card>

      <Card>
        <H2>Tu connais tout le quartier ?</H2>
        <Body>Les cercles naissent grâce à une maman qui accueille. Hôte fondatrice : tu choisis le rituel, on forme le cercle autour de toi, priorité ateliers.</Body>
        <SecondaryButton label="Je veux accueillir un cercle" onPress={() => Share.share({ message: 'Je me propose pour accueillir un cercle de mamans du quartier avec Le Cercle des Voisines. https://voizines.com/?source=hote-fondatrice' })} />
      </Card>
      <PrimaryButton label="Inviter une voisine" onPress={invite} />
      <Body muted>
        Une maman croisée à la PMI, à la pharmacie ou au parc vaut mieux que
        dix inscriptions au hasard.
      </Body>
      <SecondaryButton
        label="Rejoindre la liste d’attente"
        onPress={() => router.push('/liste' as never)}
      />
      <SecondaryButton
        label="Voir un cercle déjà formé, démo"
        onPress={() => router.replace('/cercle' as never)}
      />
    </Screen>
  );
}
