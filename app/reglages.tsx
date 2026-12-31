import React, { useState } from 'react';
import { Alert, Text } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Body,
  Card,
  H1,
  H2,
  Screen,
  SecondaryButton,
} from '../components/ui';
import { ToggleRow } from '../components/enhancements';
import { colors } from '../constants/theme';
import { useAuth } from '../lib/auth';
import { enablePushNotifications } from '../lib/notifications';
import { PrimaryButton } from '../components/ui';

export default function Reglages() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [ritualReminder, setRitualReminder] = useState(true);
  const [helpAnswer, setHelpAnswer] = useState(true);
  const [atelierNews, setAtelierNews] = useState(false);
  const [pause, setPause] = useState(false);
  const [largeText, setLargeText] = useState(false);

  return (
    <Screen>
      <SecondaryButton label="Retour" onPress={() => router.back()} />
      <H1>Réglages doux</H1>
      <Body muted>
        Maximum deux notifications par semaine. Jamais la nuit. Jamais pour te
        faire culpabiliser.
      </Body>

      <Card>
        <H2>Notifications</H2>
        <ToggleRow
          label="Rappel du rituel"
          description="La veille au soir, une seule fois"
          value={ritualReminder}
          onChange={setRitualReminder}
        />
        <ToggleRow
          label="Réponse à mon entraide"
          description="Quand une voisine s’en occupe"
          value={helpAnswer}
          onChange={setHelpAnswer}
        />
        <PrimaryButton
          label="Activer les notifications sur ce téléphone"
          onPress={async () => {
            if (!user) return;
            try {
              const r = await enablePushNotifications(user.id);
              Alert.alert('Notifications', r === 'enabled' ? 'Activées. Maximum deux par semaine, jamais la nuit.' : r === 'web' ? 'Sur le web, installe l\'application Android pour les recevoir.' : 'Permission refusée, tu peux l\'activer dans les réglages du téléphone.');
            } catch { Alert.alert('Notifications', 'Impossible pour le moment, réessaie plus tard.'); }
          }}
        />
        <ToggleRow
          label="Nouveaux ateliers"
          description="Désactivé par défaut, à toi de choisir"
          value={atelierNews}
          onChange={setAtelierNews}
        />
      </Card>

      <Card>
        <H2>Mode pause</H2>
        <ToggleRow
          label="Je souffle"
          description="Notifications coupées, tu restes dans le cercle, personne n’est prévenu"
          value={pause}
          onChange={setPause}
        />
        {pause && (
          <Body muted>Pause activée. Reviens quand tu veux, on sera là.</Body>
        )}
      </Card>

      <Card>
        <H2>Lisibilité</H2>
        <ToggleRow
          label="Texte plus grand"
          description="Pour les lectures d’une main, bébé dans l’autre bras"
          value={largeText}
          onChange={setLargeText}
        />
        <Text
          style={{
            fontSize: largeText ? 21 : 16,
            lineHeight: largeText ? 29 : 23,
            color: colors.ink,
          }}
        >
          Aperçu : jeudi 10h, balade poussette devant la médiathèque.
        </Text>
      </Card>

      <Card>
        <H2>Ton compte</H2>
        {user ? (
          <>
            <Body muted>Connectée avec {user.email}.</Body>
            <SecondaryButton
              label="Se déconnecter"
              onPress={async () => {
                await signOut();
              }}
            />
          </>
        ) : (
          <>
            <Body muted>
              Pas encore connectée. Un code par mail, sans mot de passe.
            </Body>
            <SecondaryButton
              label="Se connecter"
              onPress={() => router.push('/connexion' as never)}
            />
          </>
        )}
      </Card>

      <Card>
        <H2>Tes données</H2>
        <Body muted>
          Prénom, quartier, tranche d’âge de ton bébé. Jamais ton adresse,
          jamais le nom de ton bébé, jamais de photo obligatoire.
        </Body>
        <SecondaryButton
          label="Exporter mes données"
          onPress={() =>
            Alert.alert('Export', 'Disponible avec le compte réel, en phase 2.')
          }
        />
        <SecondaryButton
          label="Supprimer mon compte"
          onPress={() =>
            Alert.alert(
              'Supprimer ton compte ?',
              'Tout serait effacé, y compris tes publications.'
            )
          }
        />
      </Card>
    </Screen>
  );
}
