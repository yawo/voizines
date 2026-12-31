import React, { useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Badge,
  Body,
  Card,
  H1,
  PrimaryButton,
  Screen,
  SecondaryButton,
} from '../components/ui';
import { colors, radius, spacing } from '../constants/theme';
import { useAuth } from '../lib/auth';
import { isProtectedRoute } from '../lib/routes';
import {
  clearProfileDraft,
  loadProfileDraft,
  upsertOwnProfile,
} from '../lib/profile';
import { supabase } from '../lib/supabase';

export default function Connexion() {
  const router = useRouter();
  const { next } = useLocalSearchParams<{ next?: string }>();
  const { user, configured, sendCode, verifyCode, signOut } = useAuth();
  // Only ever redirect back into the member area, never to arbitrary paths.
  const destination =
    next && isProtectedRoute(next.replace(/^\//, '')) ? next : '/cercle';
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const onSendCode = async () => {
    setBusy(true);
    setMessage(null);
    const { error } = await sendCode(email);
    setBusy(false);
    if (error) {
      setMessage(
        'On n’a pas pu envoyer le code. Vérifie ton adresse et réessaie.'
      );
    } else {
      setCodeSent(true);
      setMessage('Code envoyé. Regarde ta boîte mail, il arrive en une minute.');
    }
  };

  const onVerifyCode = async () => {
    setBusy(true);
    setMessage(null);
    const { error } = await verifyCode(email, code);
    setBusy(false);
    if (error) {
      setMessage('Ce code ne marche pas. Vérifie les 6 chiffres, ou renvoie un code.');
    } else {
      // Save onboarding answers collected before login, if any.
      const draft = await loadProfileDraft();
      if (draft && supabase) {
        const { data } = await supabase.auth.getUser();
        if (data.user) {
          const saved = await upsertOwnProfile(data.user.id, draft);
          if (!saved.error) await clearProfileDraft();
        }
      }
      router.replace(destination as never);
    }
  };

  if (user) {
    return (
      <Screen>
        <Badge label="Connectée" />
        <H1>Te revoilà</H1>
        <Body>Tu es connectée avec {user.email}.</Body>
        <PrimaryButton
          label="Aller à mon cercle"
          onPress={() => router.replace(destination as never)}
        />
        <SecondaryButton
          label="Se déconnecter"
          onPress={async () => {
            await signOut();
            setCodeSent(false);
            setCode('');
          }}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <SecondaryButton label="Retour" onPress={() => router.back()} />
      <Badge label="Ton compte" />
      <H1>Se connecter, sans mot de passe</H1>
      <Body>
        On t’envoie un code à 6 chiffres par mail, avec un lien de
        connexion en secours. Rien à retenir, rien à inventer entre deux
        biberons.
      </Body>

      {!configured && (
        <Card>
          <Body>
            La connexion n’est pas encore configurée sur cette version.
          </Body>
        </Card>
      )}

      <TextInput
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        placeholder="ton@mail.fr"
        placeholderTextColor={colors.muted}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        editable={!codeSent}
      />

      {!codeSent ? (
        <PrimaryButton
          label={busy ? 'Envoi du code…' : 'Recevoir mon code'}
          onPress={emailValid && !busy ? onSendCode : () => {}}
        />
      ) : (
        <>
          <TextInput
            style={styles.input}
            value={code}
            onChangeText={(text) => setCode(text.replace(/[^0-9]/g, ''))}
            placeholder="123456"
            placeholderTextColor={colors.muted}
            keyboardType="number-pad"
            maxLength={6}
          />
          <PrimaryButton
            label={busy ? 'Vérification…' : 'Valider le code'}
            onPress={code.length === 6 && !busy ? onVerifyCode : () => {}}
          />
          <SecondaryButton
            label="Renvoyer un code"
            onPress={busy ? () => {} : onSendCode}
          />
          <SecondaryButton
            label="Changer d’adresse mail"
            onPress={() => {
              setCodeSent(false);
              setCode('');
              setMessage(null);
            }}
          />
        </>
      )}

      {message && <Body muted>{message}</Body>}
      <Body muted>
        Ton adresse mail sert uniquement à te connecter. Jamais partagée avec
        ton cercle.
      </Body>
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
});
