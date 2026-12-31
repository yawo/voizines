import React, { useEffect, useState } from 'react';
import { Share, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Avatar,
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
import { spacing } from '../constants/theme';
import { useAuth } from '../lib/auth';
import {
  AGE_BAND_LABELS,
  fetchOwnProfile,
  type Profile,
} from '../lib/profile';

export default function Profil() {
  const router = useRouter();
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let mounted = true;
    if (!user) {
      setLoaded(true);
      return;
    }
    fetchOwnProfile(user.id)
      .then((data) => {
        if (mounted) setProfile(data);
      })
      .catch(() => {
        if (mounted) setProfile(null);
      })
      .finally(() => {
        if (mounted) setLoaded(true);
      });
    return () => {
      mounted = false;
    };
  }, [user]);

  if (loaded && !profile) {
    return (
      <Screen>
        <SecondaryButton label="Retour au cercle" onPress={() => router.back()} />
        <H1>Ton profil</H1>
        <Body>
          On n’a pas encore ton prénom, ton quartier et l’âge de ton bébé.
          Deux minutes, et ton cercle peut se former.
        </Body>
        <PrimaryButton
          label="Compléter mon profil"
          onPress={() => router.replace('/' as never)}
        />
      </Screen>
    );
  }

  if (!profile) {
    return (
      <Screen>
        <Body muted>On charge ton profil…</Body>
      </Screen>
    );
  }

  return (
    <Screen>
      <SecondaryButton label="Retour au cercle" onPress={() => router.back()} />
      <View style={styles.header}>
        <Avatar name={profile.first_name} index={1} />
        <View>
          <H1>{profile.first_name}</H1>
          <Body muted>
            Quartier {profile.neighbourhood},{' '}
            {AGE_BAND_LABELS[profile.baby_age_band].toLowerCase()}
          </Body>
        </View>
      </View>
      <Card>
        <H2>Merci reçus</H2>
        <Body>« Merci pour la soupe, tu m'as sauvée mardi. »</Body>
        <Body muted>La gratitude est notre monnaie. Elle se partage, sans classement, sans likes.</Body>
        <SecondaryButton label="Partager un merci" onPress={() => Share.share({ message: 'Merci pour la soupe, tu m\'as sauvée mardi. Le Cercle des Voisines, des voisines, pas un énième groupe. https://voizines.com/?source=merci' })} />
      </Card>
      <Badge
        label={
          profile.verification_status === 'verified'
            ? 'Maman vérifiée'
            : 'Vérification en cours'
        }
      />

      {profile.needs.length > 0 && (
        <>
          <H2>Ce qui te ferait du bien</H2>
          <View style={styles.chips}>
            {profile.needs.map((need) => (
              <Chip key={need} label={need} />
            ))}
          </View>
        </>
      )}

      {profile.offers.length > 0 && (
        <>
          <H2>Ce que tu peux offrir</H2>
          <View style={styles.chips}>
            {profile.offers.map((offer) => (
              <Chip key={offer} label={offer} />
            ))}
          </View>
        </>
      )}

      <Card>
        <Body muted>
          Juste ton prénom, ton quartier et la tranche d’âge de ton bébé.
          Jamais ton adresse, jamais le nom de ton bébé.
        </Body>
      </Card>

      <SecondaryButton
        label="Réglages"
        onPress={() => router.push('/reglages' as never)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
