import React, { useMemo, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Badge,
  Body,
  Card,
  Chip,
  H1,
  H2,
  PrimaryButton,
  Screen,
  SecondaryButton,
} from '../components/ui';
import { AdminNav } from '../components/admin-ui';
import { useAdmin } from '../lib/admin-store';
import { spacing } from '../constants/theme';

const neighbourhoods = ['Tous', 'Centre', 'Gare', 'Parc'];
const ages = ['Tous âges', '0-3 mois', '4-6 mois', '7-12 mois', '13-18 mois'];

export default function AdminAttente() {
  const router = useRouter();
  const { candidates, verifyCandidate, formCircle } = useAdmin();
  const [area, setArea] = useState('Tous');
  const [age, setAge] = useState('Tous âges');
  const [selected, setSelected] = useState<string[]>([]);
  const [hostId, setHostId] = useState<string | null>(null);

  const visible = candidates.filter(
    (c) =>
      (area === 'Tous' || c.neighbourhood === area) &&
      (age === 'Tous âges' || c.babyAgeBand === age)
  );
  const chosen = candidates.filter((c) => selected.includes(c.id));

  const warnings = useMemo(() => {
    const list: string[] = [];
    if (new Set(chosen.map((c) => c.neighbourhood)).size > 1)
      list.push('Quartiers mélangés : la marche de 15 minutes ne tiendra pas.');
    if (new Set(chosen.map((c) => c.babyAgeBand)).size > 2)
      list.push('Écart d’âge large : les rythmes de bébé vont diverger.');
    if (chosen.some((c) => !c.verified))
      list.push('Une maman non vérifiée est sélectionnée.');
    if (selected.length > 0 && selected.length < 6)
      list.push(`Encore ${6 - selected.length} maman(s) pour former un cercle.`);
    if (selected.length > 8) list.push('Maximum 8 mamans par cercle.');
    return list;
  }, [chosen, selected.length]);

  const toggle = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
    if (hostId === id) setHostId(null);
  };

  const create = () => {
    if (!hostId) {
      Alert.alert('Choisis une hôtesse', 'Une maman chaude et fiable par cercle.');
      return;
    }
    const circle = formCircle(selected, hostId);
    if (!circle) {
      Alert.alert('Cercle incomplet', 'Il faut entre 6 et 8 mamans sélectionnées.');
      return;
    }
    setSelected([]);
    setHostId(null);
    Alert.alert(
      'Cercle formé',
      `${circle.name}, hôtesse ${circle.hostName}. Prochaine étape : planifier le premier rituel.`
    );
    router.push('/admin-cercles' as never);
  };

  return (
    <Screen>
      <Badge label="Admin concierge" />
      <H1>Liste d’attente</H1>
      <Body muted>
        Sélectionne 6 à 8 mamans du même quartier, au même stade, puis désigne
        l’hôtesse. C’est ton matching, à la main, jusqu’à 20 cercles.
      </Body>
      <AdminNav active="attente" />

      <View style={styles.chips}>
        {neighbourhoods.map((item) => (
          <Chip key={item} label={item} selected={area === item} onPress={() => setArea(item)} />
        ))}
      </View>
      <View style={styles.chips}>
        {ages.map((item) => (
          <Chip key={item} label={item} selected={age === item} onPress={() => setAge(item)} />
        ))}
      </View>

      <Card>
        <H2>{selected.length} sélectionnée(s)</H2>
        {warnings.map((warning) => (
          <Body key={warning} muted>{warning}</Body>
        ))}
        {chosen.length > 0 && (
          <>
            <Body>Qui accueille le premier rituel ?</Body>
            <View style={styles.chips}>
              {chosen.map((c) => (
                <Chip
                  key={c.id}
                  label={c.firstName}
                  selected={hostId === c.id}
                  onPress={() => setHostId(c.id)}
                />
              ))}
            </View>
          </>
        )}
        <PrimaryButton label="Former le cercle" onPress={create} />
        {selected.length > 0 && (
          <SecondaryButton
            label="Tout désélectionner"
            onPress={() => {
              setSelected([]);
              setHostId(null);
            }}
          />
        )}
      </Card>

      {visible.map((candidate) => (
        <Card key={candidate.id}>
          <Badge
            label={`${candidate.neighbourhood}, bébé ${candidate.babyAgeBand}, via ${candidate.source}`}
          />
          <Body>
            {candidate.firstName}, en attente depuis {candidate.waitingDays} jours
          </Body>
          <Body muted>
            Besoin : {candidate.need}.{' '}
            {candidate.verified ? 'Vérifiée.' : 'Pas encore vérifiée.'}
          </Body>
          <View style={styles.chips}>
            <Chip
              label={selected.includes(candidate.id) ? 'Sélectionnée' : 'Sélectionner'}
              selected={selected.includes(candidate.id)}
              onPress={() => toggle(candidate.id)}
            />
            {!candidate.verified && (
              <Chip label="Marquer vérifiée" onPress={() => verifyCandidate(candidate.id)} />
            )}
          </View>
        </Card>
      ))}
      {visible.length === 0 && (
        <Body muted>Personne dans ce filtre. Élargis le quartier ou l’âge.</Body>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
