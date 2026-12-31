import React, { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Badge,
  Body,
  Card,
  Chip,
  H1,
  PrimaryButton,
  Screen,
  SecondaryButton,
} from '../components/ui';
import { colors, radius, spacing } from '../constants/theme';
import { joinWaitlist } from '../lib/waitlist';
import type { BabyAgeBand } from '../lib/profile';

const AREAS = ['Centre', 'Gare', 'Parc', 'Écoles', 'Haut du quartier'];
const AGES: { label: string; value: BabyAgeBand }[] = [
  { label: 'J’attends un bébé', value: 'expecting' },
  { label: '0-3 mois', value: '0-3' },
  { label: '4-6 mois', value: '4-6' },
  { label: '7-12 mois', value: '7-12' },
  { label: '13-18 mois', value: '13-18' },
];

export default function Liste() {
  const router = useRouter();
  const [firstName, setFirstName] = useState('');
  const [area, setArea] = useState<string | null>(null);
  const [age, setAge] = useState<BabyAgeBand | null>(null);
  const [contact, setContact] = useState('');
  const [invitationCode, setInvitationCode] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const valid =
    firstName.trim().length > 0 &&
    area !== null &&
    age !== null &&
    contact.trim().length >= 5 &&
    consent;

  const submit = async () => {
    if (!valid || !area || !age) {
      setMessage(
        'Il manque une info. Prénom, quartier, âge de bébé, contact et la case à cocher suffisent.'
      );
      return;
    }
    setBusy(true);
    setMessage(null);
    const { error } = await joinWaitlist({
      first_name: firstName,
      neighbourhood: area,
      baby_age_band: age,
      contact,
      source: 'app',
      invitation_code: invitationCode,
    });
    setBusy(false);
    if (error) {
      setMessage('Oups, l’inscription n’est pas passée. Réessaie dans un instant.');
    } else {
      setDone(true);
    }
  };

  if (done) {
    return (
      <Screen>
        <Badge label="Sur la liste" />
        <H1>Tu es sur la liste</H1>
        <Body>
          On forme ton cercle par quartier et par âge de bébé, à la main.
          Réponse sous 7 jours, promis, même si ce n’est pas encore complet.
        </Body>
        <PrimaryButton
          label="Voir comment ça marche"
          onPress={() => router.replace('/attente' as never)}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <SecondaryButton label="Retour" onPress={() => router.back()} />
      <Badge label="Liste d’attente" />
      <H1>Je veux mon cercle</H1>
      <Body>
        6 à 8 mamans près de chez toi, au même stade. On te recontacte quand
        ton cercle se forme.
      </Body>

      <TextInput
        style={styles.input}
        value={firstName}
        onChangeText={setFirstName}
        placeholder="Ton prénom"
        placeholderTextColor={colors.muted}
        autoCapitalize="words"
      />

      <Body muted>Ton quartier</Body>
      <View style={styles.chips}>
        {AREAS.map((option) => (
          <Chip
            key={option}
            label={option}
            selected={area === option}
            onPress={() => setArea(option)}
          />
        ))}
      </View>

      <Body muted>Ton bébé a...</Body>
      <View style={styles.chips}>
        {AGES.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            selected={age === option.value}
            onPress={() => setAge(option.value)}
          />
        ))}
      </View>

      <TextInput
        style={styles.input}
        value={contact}
        onChangeText={setContact}
        placeholder="Ton mobile ou ton email"
        placeholderTextColor={colors.muted}
        autoCapitalize="none"
        autoCorrect={false}
      />
      <TextInput
        style={styles.input}
        value={invitationCode}
        onChangeText={setInvitationCode}
        placeholder="Code d’invitation, si tu en as un"
        placeholderTextColor={colors.muted}
        autoCapitalize="none"
        autoCorrect={false}
      />

      <Card>
        <Chip
          label={consent ? '✓ J’accepte d’être recontactée' : 'J’accepte d’être recontactée'}
          selected={consent}
          onPress={() => setConsent(!consent)}
        />
        <Body muted>
          Pour la formation de ton cercle uniquement. Tes données ne sont ni
          vendues ni partagées, suppression à tout moment sur demande.
        </Body>
      </Card>

      <PrimaryButton
        label={busy ? 'On t’inscrit…' : 'Je veux mon cercle'}
        onPress={busy ? () => {} : submit}
      />
      {message && <Body muted>{message}</Body>}
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.small,
    minHeight: 56,
    paddingHorizontal: spacing.md,
    fontSize: 18,
    color: colors.ink,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
