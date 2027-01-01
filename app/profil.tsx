import React, { useEffect, useState } from 'react';
import { Alert, Share, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Avatar, Badge, Body, Card, Chip, H1, H2,
  PrimaryButton, Screen, SecondaryButton,
} from '../components/ui';
import { Field, showError, useMyCircle } from '../components/backend-ui';
import { spacing } from '../constants/theme';
import { useAuth } from '../lib/auth';
import { AGE_BAND_LABELS, fetchOwnProfile, type Profile } from '../lib/profile';
import { supabase } from '../lib/supabase';
import {
  blockUser, fetchThanks, reportUser, sendThanks, type Thanks,
} from '../lib/backend';

export default function Profil() {
  const router = useRouter();
  const { user } = useAuth();
  const params = useLocalSearchParams<{ member?: string }>();
  const targetId = params.member && params.member !== user?.id ? params.member : null;
  const { circle, members, nameOf } = useMyCircle();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [thanks, setThanks] = useState<Thanks[]>([]);
  const [merci, setMerci] = useState('');

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        if (!user) return;
        if (targetId) {
          // Co-member profile, readable only inside a shared circle (RLS).
          const { data } = supabase
            ? await supabase.from('profiles').select('*').eq('id', targetId).maybeSingle()
            : { data: null };
          if (mounted) setProfile((data as Profile | null) ?? null);
        } else {
          const own = await fetchOwnProfile(user.id);
          if (mounted) setProfile(own);
        }
      } catch {
        if (mounted) setProfile(null);
      } finally {
        if (mounted) setLoaded(true);
      }
    })();
    return () => { mounted = false; };
  }, [user, targetId]);

  useEffect(() => {
    if (!circle) return;
    fetchThanks(circle.id).then(setThanks).catch(() => setThanks([]));
  }, [circle]);

  const shownId = targetId ?? user?.id;
  const received = thanks.filter((t) => t.to_user === shownId);

  if (loaded && !profile) {
    return (
      <Screen>
        <SecondaryButton label="Retour au cercle" onPress={() => router.back()} />
        <H1>{targetId ? 'Profil de ta voisine' : 'Ton profil'}</H1>
        <Body>
          {targetId
            ? 'Cette voisine n’a pas encore complété son profil.'
            : 'On n’a pas encore ton prénom, ton quartier et l’âge de ton bébé. Deux minutes, et ton cercle peut se former.'}
        </Body>
        {!targetId && (
          <PrimaryButton
            label="Compléter mon profil"
            onPress={() => router.replace('/' as never)}
          />
        )}
      </Screen>
    );
  }

  if (!profile) {
    return (
      <Screen>
        <Body muted>On charge le profil…</Body>
      </Screen>
    );
  }

  const sendMerci = async () => {
    if (!circle || !targetId || !merci.trim()) return;
    try {
      await sendThanks({ circleId: circle.id, toUser: targetId, message: merci });
      setMerci('');
      setThanks(await fetchThanks(circle.id));
      Alert.alert('Merci envoyé', 'La gratitude est notre monnaie.');
    } catch (e) { showError(e); }
  };

  const report = () => {
    if (!targetId) return;
    Alert.alert('Signaler cette voisine ?', 'Une vraie personne lira ton signalement sous 24h.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Signaler',
        onPress: async () => {
          try {
            await reportUser({
              reportedUserId: targetId,
              contextType: 'profile',
              reason: 'Signalé depuis le profil',
            });
            Alert.alert('Signalé', 'Merci, on regarde ça vite.');
          } catch (e) { showError(e); }
        },
      },
    ]);
  };

  const block = () => {
    if (!targetId) return;
    Alert.alert('Bloquer cette voisine ?', 'Elle ne sera pas prévenue.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Bloquer',
        onPress: async () => {
          try {
            await blockUser(targetId);
            Alert.alert('Bloquée', 'Tu ne verras plus ses messages d’entraide.');
            router.back();
          } catch (e) { showError(e); }
        },
      },
    ]);
  };

  const memberRole = members.find((m) => m.user_id === shownId)?.role;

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
            {memberRole === 'host' ? ', hôtesse du cercle' : ''}
          </Body>
        </View>
      </View>

      <Badge
        label={
          profile.verification_status === 'verified'
            ? 'Maman vérifiée'
            : 'Vérification en cours'
        }
      />

      <Card>
        <H2>Merci reçus ({received.length})</H2>
        {received.length === 0 ? (
          <Body muted>
            Pas encore de merci. La gratitude est notre monnaie, sans
            classement, sans likes.
          </Body>
        ) : (
          received.slice(0, 5).map((t) => (
            <Body key={t.id}>
              « {t.message} » — {nameOf(t.from_user)}
            </Body>
          ))
        )}
        {!targetId && received[0] && (
          <SecondaryButton
            label="Partager un merci"
            onPress={() =>
              Share.share({
                message: `${received[0].message} Le Cercle des Voisines, des voisines, pas un énième groupe. https://voizines.com/?source=merci`,
              })
            }
          />
        )}
      </Card>

      {targetId && circle && (
        <Card>
          <H2>Dire merci à {profile.first_name}</H2>
          <Field
            value={merci}
            onChangeText={setMerci}
            placeholder="Ex. Merci pour la soupe, tu m’as sauvée mardi"
          />
          <PrimaryButton label="Envoyer ce merci" onPress={sendMerci} />
        </Card>
      )}

      {profile.needs.length > 0 && (
        <>
          <H2>{targetId ? 'Ce qui lui ferait du bien' : 'Ce qui te ferait du bien'}</H2>
          <View style={styles.chips}>
            {profile.needs.map((need) => <Chip key={need} label={need} />)}
          </View>
        </>
      )}

      {profile.offers.length > 0 && (
        <>
          <H2>{targetId ? 'Ce qu’elle peut offrir' : 'Ce que tu peux offrir'}</H2>
          <View style={styles.chips}>
            {profile.offers.map((offer) => <Chip key={offer} label={offer} />)}
          </View>
        </>
      )}

      <Card>
        <Body muted>
          Juste un prénom, un quartier et la tranche d’âge du bébé. Jamais
          d’adresse, jamais le nom du bébé.
        </Body>
      </Card>

      {targetId ? (
        <>
          <SecondaryButton label="Signaler" onPress={report} />
          <SecondaryButton label="Bloquer" onPress={block} />
        </>
      ) : (
        <SecondaryButton
          label="Réglages"
          onPress={() => router.push('/reglages' as never)}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
