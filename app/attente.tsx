import React from 'react';
import { Share } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Badge, Body, Card, H1, H2,
  PrimaryButton, Screen, SecondaryButton,
} from '../components/ui';
import { CircleGate, LoadingOrError, useMyCircle } from '../components/backend-ui';
import { ProgressBar } from '../components/enhancements';
import { useAuth } from '../lib/auth';

export default function Attente() {
  const router = useRouter();
  const { user } = useAuth();
  const { loading, circle, members, error, reload } = useMyCircle();

  const invite = async () => {
    await Share.share({
      message: circle
        ? `Je forme un petit cercle de mamans du quartier avec Le Cercle des Voisines. Rejoins-nous avec le code ${circle.invite_code} sur https://voizines.com/?source=invite-voisine`
        : 'Je rejoins un petit cercle de mamans du quartier, balade poussette chaque semaine et entraide entre voisines. Tu viens ? https://voizines.com/?source=invite-voisine',
    });
  };

  return (
    <Screen>
      <Badge label="Cercle en formation" />
      <H1>Ton cercle se forme</H1>
      <Body>
        On ne te mettra jamais dans un cercle au hasard pour aller plus vite.
        Un cercle complet, c’est 6 à 8 mamans près de chez toi.
      </Body>

      {user && <LoadingOrError loading={loading} error={error} onRetry={reload} />}
      {user && !loading && !error && !circle && <CircleGate onDone={reload} />}

      {circle && (
        <Card>
          <ProgressBar value={Math.min(members.length, 8)} total={8} />
          <Body muted>
            {circle.name}, {circle.neighbourhood}.{' '}
            {members.length >= 6
              ? 'Ton cercle est complet, beau travail.'
              : `Il manque encore ${6 - members.length} maman${6 - members.length > 1 ? 's' : ''} pour atteindre 6.`}{' '}
            Code d’invitation : {circle.invite_code}
          </Body>
          <SecondaryButton
            label="Voir mon cercle"
            onPress={() => router.replace('/cercle' as never)}
          />
        </Card>
      )}

      <Card>
        <H2>Ce qui se passe ensuite</H2>
        <Body>1. On complète le cercle, à la main, mamans vérifiées.</Body>
        <Body>2. Tu reçois le prénom de tes voisines et le premier rituel.</Body>
        <Body>3. Vous vous rencontrez en vrai. L’entraide démarre après.</Body>
      </Card>

      <Card>
        <H2>Tu connais tout le quartier ?</H2>
        <Body>
          Les cercles naissent grâce à une maman qui accueille. Hôte
          fondatrice : tu choisis le rituel, on forme le cercle autour de toi,
          priorité ateliers.
        </Body>
        <SecondaryButton
          label="Je veux accueillir un cercle"
          onPress={() =>
            Share.share({
              message:
                'Je me propose pour accueillir un cercle de mamans du quartier avec Le Cercle des Voisines. https://voizines.com/?source=hote-fondatrice',
            })
          }
        />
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
    </Screen>
  );
}
