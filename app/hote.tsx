import React, { useEffect, useState } from 'react';
import { Share, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Badge, Body, Card, Chip, H1, H2,
  PrimaryButton, Screen, SecondaryButton,
} from '../components/ui';
import { CircleGate, LoadingOrError, useMyCircle } from '../components/backend-ui';
import { fetchRituals, fetchRsvps, type Ritual } from '../lib/backend';

const HOST_CHECKLIST = [
  'Confirmer le point de rendez-vous la veille',
  'Vérifier la météo et le plan B café',
  'Accueillir chaque maman par son prénom',
  'Présenter les nouvelles au groupe',
  'Attendre 10 minutes les retardataires, sans stress',
  'Terminer en demandant : tu as pu souffler ?',
];

export default function Hote() {
  const router = useRouter();
  const { loading, circle, error, reload, nameOf } = useMyCircle();
  const [done, setDone] = useState<string[]>([]);
  const [ritual, setRitual] = useState<Ritual | null>(null);
  const [coming, setComing] = useState<string[]>([]);

  useEffect(() => {
    if (!circle) return;
    (async () => {
      try {
        const rituals = await fetchRituals(circle.id);
        setRitual(rituals[0] ?? null);
        if (rituals[0]) {
          const rsvps = await fetchRsvps([rituals[0].id]);
          setComing(
            rsvps.filter((r) => r.status === 'yes').map((r) => nameOf(r.user_id))
          );
        }
      } catch {
        setRitual(null);
      }
    })();
  }, [circle, nameOf]);

  const toggle = (item: string) =>
    setDone((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );

  const message = ritual
    ? `Coucou les voisines, ${ritual.when_label.toLowerCase()} ${ritual.title.toLowerCase()} à ${ritual.meeting_point}. Arrivez quand vous pouvez, on attend 10 minutes. Sans pression si la nuit a été rude.`
    : 'Coucou les voisines, on se retrouve cette semaine pour une balade poussette. Arrivez quand vous pouvez, sans pression si la nuit a été rude.';

  return (
    <Screen>
      <SecondaryButton label="Retour au rituel" onPress={() => router.back()} />
      <Badge label="Mode hôtesse" />
      <H1>Cette semaine, c’est toi qui accueilles</H1>
      <LoadingOrError loading={loading} error={error} onRetry={reload} />
      {!loading && !error && !circle && <CircleGate onDone={reload} />}
      {circle && (
        <>
          <Body muted>
            {ritual
              ? `${ritual.when_label}, ${ritual.title.toLowerCase()}. ${
                  coming.length
                    ? `${coming.join(', ')} ont dit oui.`
                    : 'Personne n’a encore répondu.'
                } Ton rôle : accueillir, pas animer comme une pro.`
              : 'Aucun rituel planifié. Crée le premier, puis reviens ici pour préparer l’accueil.'}
          </Body>
          {!ritual && (
            <PrimaryButton
              label="Créer un rituel"
              onPress={() => router.push('/rituel' as never)}
            />
          )}

          <Card>
            <H2>Ta check-list douce</H2>
            {HOST_CHECKLIST.map((item) => (
              <View key={item} style={styles.row}>
                <Chip
                  label={done.includes(item) ? 'Fait' : 'À faire'}
                  selected={done.includes(item)}
                  onPress={() => toggle(item)}
                />
                <View style={{ flex: 1 }}>
                  <Body>{item}</Body>
                </View>
              </View>
            ))}
            <Body muted>
              {done.length} sur {HOST_CHECKLIST.length}. Le reste peut attendre.
            </Body>
          </Card>

          <Card>
            <H2>Message prêt à envoyer</H2>
            <Body muted>{message}</Body>
            <PrimaryButton
              label="Partager ce message"
              onPress={() => Share.share({ message })}
            />
          </Card>

          <Body muted>
            Une maman ne vient pas ? Aucune relance. Elle reviendra quand elle
            pourra, et on l’accueillera pareil.
          </Body>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
