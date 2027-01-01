import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Image, Share, StyleSheet, View } from 'react-native';
import {
  Badge, Body, BottomNav, Card, Chip, H1, H2,
  PrimaryButton, Screen, SecondaryButton,
} from '../components/ui';
import {
  CircleGate, Field, LoadingOrError, showError, useMyCircle,
} from '../components/backend-ui';
import { colors, radius } from '../constants/theme';
import { addRitualToCalendar } from '../lib/calendar';
import { useAuth } from '../lib/auth';
import {
  createRitual, fetchRituals, fetchRsvps, setRsvp,
  type Ritual, type Rsvp,
} from '../lib/backend';

const FELT = [
  { label: 'Oui', value: 'oui' },
  { label: 'Un peu', value: 'un_peu' },
  { label: 'Pas cette fois', value: 'pas_cette_fois' },
] as const;

export default function Rituel() {
  const { user } = useAuth();
  const { loading, circle, error, reload, nameOf } = useMyCircle();
  const [rituals, setRituals] = useState<Ritual[]>([]);
  const [rsvps, setRsvps] = useState<Rsvp[]>([]);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [when, setWhen] = useState('');
  const [place, setPlace] = useState('');
  const [note, setNote] = useState('');

  const load = useCallback(async () => {
    if (!circle) return;
    try {
      const list = await fetchRituals(circle.id);
      setRituals(list);
      setRsvps(await fetchRsvps(list.map((r) => r.id)));
    } catch (e) {
      showError(e);
    }
  }, [circle]);

  useEffect(() => { load(); }, [load]);

  const answer = async (ritual: Ritual, status: 'yes' | 'no') => {
    try {
      await setRsvp(ritual.id, status);
      await load();
    } catch (e) { showError(e); }
  };

  const feel = async (ritual: Ritual, felt: Rsvp['felt']) => {
    try {
      const mine = rsvps.find((r) => r.ritual_id === ritual.id && r.user_id === user?.id);
      await setRsvp(ritual.id, mine?.status ?? 'yes', felt);
      await load();
    } catch (e) { showError(e); }
  };

  const create = async () => {
    if (!circle) return;
    if (!title.trim() || !when.trim() || !place.trim()) {
      Alert.alert('Il manque un détail', 'Titre, quand et lieu de rendez-vous.');
      return;
    }
    try {
      await createRitual({
        circleId: circle.id, title, whenLabel: when,
        meetingPoint: place, note,
      });
      setTitle(''); setWhen(''); setPlace(''); setNote(''); setOpen(false);
      await load();
      Alert.alert('C’est créé', 'Ton cercle le voit maintenant.');
    } catch (e) { showError(e); }
  };

  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <Image source={require('../assets/images/cercle.jpg')} style={styles.hero} resizeMode="cover" />
        <Badge label="Rituels du cercle" />
        <H1>Se voir chaque semaine</H1>
        <LoadingOrError loading={loading} error={error} onRetry={reload} />
        {!loading && !error && !circle && <CircleGate onDone={reload} />}
        {circle && (
          <>
            {rituals.length === 0 && (
              <Card>
                <Body>
                  Aucun rituel pour l’instant. Propose une balade poussette,
                  un café, un tour de parc : simple, près de chez vous.
                </Body>
              </Card>
            )}
            {rituals.map((ritual) => {
              const mine = rsvps.find(
                (r) => r.ritual_id === ritual.id && r.user_id === user?.id
              );
              const coming = rsvps.filter(
                (r) => r.ritual_id === ritual.id && r.status === 'yes'
              );
              return (
                <Card key={ritual.id}>
                  <H2>{ritual.when_label}, {ritual.title.toLowerCase()}</H2>
                  <Body>
                    {ritual.meeting_point}
                    {ritual.duration_label ? `. ${ritual.duration_label}` : ''}
                    {ritual.plan_b ? `. ${ritual.plan_b}` : ''}
                  </Body>
                  {!!ritual.note && <Body muted>{ritual.note}</Body>}
                  <Body muted>
                    Proposé par {nameOf(ritual.created_by)}. Lieu visible
                    seulement par ton cercle.
                  </Body>
                  <Body>
                    {coming.length
                      ? `${coming.map((r) => nameOf(r.user_id)).join(', ')} viennent déjà.`
                      : 'Personne n’a encore répondu.'}
                  </Body>
                  {mine?.status === 'yes' && <Body>C’est noté. Arrive comme tu es.</Body>}
                  {mine?.status === 'no' && <Body>Pas de souci. Sans justification.</Body>}
                  <PrimaryButton label="Je viens" onPress={() => answer(ritual, 'yes')} />
                  <SecondaryButton label="Je ne peux pas cette fois" onPress={() => answer(ritual, 'no')} />
                  <SecondaryButton
                    label="Ajouter à mon agenda"
                    onPress={async () => {
                      const r = await addRitualToCalendar().catch(() => 'error');
                      Alert.alert('Agenda', r === 'added'
                        ? 'Rituel ajouté, rappel une heure avant.'
                        : r === 'web'
                          ? 'Disponible dans l’application Android.'
                          : 'Permission agenda refusée.');
                    }}
                  />
                  <Body muted>Après la balade : tu as pu souffler ?</Body>
                  <View style={styles.chips}>
                    {FELT.map((option) => (
                      <Chip
                        key={option.value}
                        label={option.label}
                        selected={mine?.felt === option.value}
                        onPress={() => feel(ritual, option.value)}
                      />
                    ))}
                  </View>
                  {!!mine?.felt && (
                    <>
                      <Body muted>Merci. C’est notre mesure la plus importante.</Body>
                      <SecondaryButton
                        label="Partager ce moment"
                        onPress={() => Share.share({
                          message: 'On a marché, on a soufflé. Je rejoins un petit cercle de mamans du quartier, balade poussette chaque semaine. https://voizines.com/?source=rituel',
                        })}
                      />
                    </>
                  )}
                </Card>
              );
            })}

            {!open ? (
              <PrimaryButton label="Créer un rituel" onPress={() => setOpen(true)} />
            ) : (
              <Card>
                <H2>Créer un rituel</H2>
                <Field value={title} onChangeText={setTitle} placeholder="Titre, ex. Balade poussette" />
                <Field value={when} onChangeText={setWhen} placeholder="Quand, ex. Jeudi 10h" />
                <Field value={place} onChangeText={setPlace} placeholder="Lieu de rendez-vous (jamais ton adresse)" />
                <Field value={note} onChangeText={setNote} placeholder="Petit mot pour ton cercle" />
                <PrimaryButton label="Publier pour mon cercle" onPress={create} />
                <SecondaryButton label="Annuler" onPress={() => setOpen(false)} />
              </Card>
            )}
            <Body muted>Sans justification. On sait comment sont les nuits.</Body>
          </>
        )}
      </Screen>
      <BottomNav active="rituel" />
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { width: '100%', height: 220, borderRadius: radius.card, backgroundColor: colors.sand },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
