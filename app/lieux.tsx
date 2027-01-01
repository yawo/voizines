import React, { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Badge, Body, BottomNav, Card, H1,
  PrimaryButton, Screen, SecondaryButton,
} from '../components/ui';
import {
  CircleGate, Field, LoadingOrError, showError, useMyCircle,
} from '../components/backend-ui';
import { createHelpPost, fetchAteliers, fetchRituals } from '../lib/backend';

type RealPlace = { id: string; name: string; source: string; by: string };

export default function Lieux() {
  const router = useRouter();
  const { loading, circle, error, reload, nameOf } = useMyCircle();
  const [places, setPlaces] = useState<RealPlace[]>([]);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    if (!circle) return;
    (async () => {
      try {
        const [rituals, ateliers] = await Promise.all([
          fetchRituals(circle.id),
          fetchAteliers(circle.id),
        ]);
        const seen = new Map<string, RealPlace>();
        for (const r of rituals) {
          const key = r.meeting_point.toLowerCase();
          if (!seen.has(key)) {
            seen.set(key, {
              id: `rituel-${r.id}`, name: r.meeting_point,
              source: `Rituel : ${r.title}, ${r.when_label}`,
              by: nameOf(r.created_by),
            });
          }
        }
        for (const a of ateliers) {
          const key = a.place.toLowerCase();
          if (!seen.has(key)) {
            seen.set(key, {
              id: `atelier-${a.id}`, name: a.place,
              source: `Atelier : ${a.title}, ${a.when_label}`,
              by: nameOf(a.created_by),
            });
          }
        }
        setPlaces([...seen.values()]);
      } catch {
        setPlaces([]);
      }
    })();
  }, [circle, nameOf]);

  const suggest = async () => {
    if (!circle || !draft.trim()) return;
    try {
      await createHelpPost({
        circleId: circle.id,
        kind: 'offer',
        category: 'Bon plan du quartier',
        body: draft.trim(),
      });
      setDraft('');
      Alert.alert(
        'Partagé',
        'Ton bon plan est dans l’entraide de ton cercle pour 48h.'
      );
    } catch (e) { showError(e); }
  };

  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <H1>Bon plans du quartier</H1>
        <Body muted>
          Les lieux réels où ton cercle se retrouve, pas des adresses
          inventées. Jamais de pin sur la maison d’une maman.
        </Body>
        <LoadingOrError loading={loading} error={error} onRetry={reload} />
        {!loading && !error && !circle && <CircleGate onDone={reload} />}
        {circle && (
          <>
            {places.length === 0 ? (
              <Card>
                <Body>
                  Aucun lieu pour l’instant. Crée un premier rituel ou un
                  atelier : son lieu de rendez-vous apparaîtra ici.
                </Body>
                <PrimaryButton
                  label="Créer un rituel"
                  onPress={() => router.push('/rituel' as never)}
                />
              </Card>
            ) : (
              places.map((place) => (
                <Card key={place.id}>
                  <Badge label="Lieu du cercle" />
                  <Body>{place.name}</Body>
                  <Body muted>{place.source}</Body>
                  <Body muted>Proposé par {place.by}</Body>
                </Card>
              ))
            )}

            <Card>
              <Body>Un lieu qui t’a sauvée ? Partage-le au cercle.</Body>
              <Field
                value={draft}
                onChangeText={setDraft}
                placeholder="Ex. Café des Tilleuls, table à langer, poussette OK"
              />
              <PrimaryButton label="Partager ce bon plan" onPress={suggest} />
              <SecondaryButton
                label="Voir l’entraide"
                onPress={() => router.push('/entraide' as never)}
              />
            </Card>
          </>
        )}
      </Screen>
      <BottomNav active="lieux" />
    </View>
  );
}
