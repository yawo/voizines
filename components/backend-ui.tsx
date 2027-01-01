import React, { useCallback, useEffect, useState } from 'react';
import { Alert, StyleSheet, TextInput, View } from 'react-native';
import { Body, Card, H1, H2, PrimaryButton, SecondaryButton } from './ui';
import { colors, fonts, radius, spacing } from '../constants/theme';
import { useAuth } from '../lib/auth';
import {
  createCircle,
  fetchCircleMembers,
  fetchMyCircle,
  joinCircleByCode,
  type Circle,
  type CircleMember,
} from '../lib/backend';

export type CircleState = {
  loading: boolean;
  circle: Circle | null;
  members: CircleMember[];
  error: string | null;
  reload: () => Promise<void>;
  nameOf: (userId: string) => string;
};

export function useMyCircle(): CircleState {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [circle, setCircle] = useState<Circle | null>(null);
  const [members, setMembers] = useState<CircleMember[]>([]);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    try {
      const mine = await fetchMyCircle();
      setCircle(mine);
      setMembers(mine ? await fetchCircleMembers(mine.id) : []);
      setError(null);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'Impossible de charger ton cercle pour le moment.'
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    reload();
  }, [reload]);

  const nameOf = useCallback(
    (userId: string) => {
      if (user && userId === user.id) return 'Toi';
      const member = members.find((m) => m.user_id === userId);
      return member?.profile?.first_name ?? 'Une voisine';
    },
    [members, user]
  );

  return { loading, circle, members, error, reload, nameOf };
}

export function Field({
  value,
  onChangeText,
  placeholder,
  multiline,
  autoCapitalize,
}: {
  value: string;
  onChangeText: (v: string) => void;
  placeholder: string;
  multiline?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'characters';
}) {
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={colors.muted}
      multiline={multiline}
      autoCapitalize={autoCapitalize}
      style={[styles.input, multiline && styles.multiline]}
    />
  );
}

export function showError(e: unknown, fallback = 'Quelque chose a coincé.') {
  Alert.alert('Oups', e instanceof Error ? e.message : fallback);
}

/** Honest no-circle state: create your circle or join with an invite code.
 *  Never a fake circle. */
export function CircleGate({ onDone }: { onDone: () => Promise<void> }) {
  const [mode, setMode] = useState<'create' | 'join'>('create');
  const [name, setName] = useState('');
  const [neighbourhood, setNeighbourhood] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      if (mode === 'create') {
        if (!name.trim() || !neighbourhood.trim()) {
          Alert.alert('Il manque un détail', 'Nom du cercle et quartier.');
          return;
        }
        const circle = await createCircle(name, neighbourhood);
        Alert.alert(
          'Ton cercle existe',
          `Code d’invitation à partager avec tes voisines : ${circle.invite_code}`
        );
      } else {
        if (!code.trim()) {
          Alert.alert('Il manque le code', 'Le code reçu de ton hôtesse.');
          return;
        }
        await joinCircleByCode(code);
        Alert.alert('Bienvenue', 'Tu es dans le cercle.');
      }
      await onDone();
    } catch (e) {
      showError(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ gap: spacing.md }}>
      <H1>Ton cercle se forme</H1>
      <Body muted>
        Pas de faux cercle ici : crée le tien et invite tes voisines avec un
        code, ou rejoins celui de ton hôtesse.
      </Body>
      <Card>
        <H2>{mode === 'create' ? 'Créer mon cercle' : 'Rejoindre un cercle'}</H2>
        {mode === 'create' ? (
          <>
            <Field
              value={name}
              onChangeText={setName}
              placeholder="Nom du cercle, ex. Les Voisines du Centre"
            />
            <Field
              value={neighbourhood}
              onChangeText={setNeighbourhood}
              placeholder="Quartier (jamais ton adresse)"
            />
          </>
        ) : (
          <Field
            value={code}
            onChangeText={setCode}
            placeholder="Code d’invitation, ex. A1B2C3D4"
            autoCapitalize="characters"
          />
        )}
        <PrimaryButton
          label={busy ? 'Un instant…' : mode === 'create' ? 'Créer mon cercle' : 'Rejoindre'}
          onPress={submit}
        />
        <SecondaryButton
          label={
            mode === 'create'
              ? 'J’ai un code d’invitation'
              : 'Je préfère créer mon cercle'
          }
          onPress={() => setMode(mode === 'create' ? 'join' : 'create')}
        />
      </Card>
    </View>
  );
}

export function LoadingOrError({
  loading,
  error,
  onRetry,
}: {
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}) {
  if (loading) return <Body muted>On charge ton cercle…</Body>;
  if (error)
    return (
      <Card>
        <Body>On n’a pas pu charger : {error}</Body>
        <Body muted>
          Si la base vient d’être mise à jour, réessaie dans un instant.
        </Body>
        <SecondaryButton label="Réessayer" onPress={onRetry} />
      </Card>
    );
  return null;
}

const styles = StyleSheet.create({
  input: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.small,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    backgroundColor: colors.cream,
    color: colors.ink,
    fontFamily: fonts.sans,
    fontSize: 16,
  },
  multiline: { minHeight: 76, textAlignVertical: 'top' },
});
