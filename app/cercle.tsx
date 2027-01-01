import React, { useEffect, useState } from 'react';
import { Pressable, Share, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Avatar, Badge, Body, BottomNav, Card, H1, H2,
  PrimaryButton, Screen, SecondaryButton,
} from '../components/ui';
import { CircleGate, LoadingOrError, showError, useMyCircle } from '../components/backend-ui';
import { spacing } from '../constants/theme';
import { useAuth } from '../lib/auth';
import { fetchOwnProfile } from '../lib/profile';
import {
  fetchHelpPosts, fetchRituals, fetchRsvps, fetchThanks, setRsvp,
  type HelpPost, type Ritual, type Rsvp, type Thanks,
} from '../lib/backend';

export default function Cercle() {
  const router = useRouter();
  const { user } = useAuth();
  const { loading, circle, members, error, reload, nameOf } = useMyCircle();
  const [firstName, setFirstName] = useState<string | null>(null);
  const [ritual, setRitual] = useState<Ritual | null>(null);
  const [rsvps, setRsvps] = useState<Rsvp[]>([]);
  const [help, setHelp] = useState<HelpPost[]>([]);
  const [thanks, setThanks] = useState<Thanks[]>([]);

  useEffect(() => {
    if (user) {
      fetchOwnProfile(user.id)
        .then((p) => setFirstName(p?.first_name ?? null))
        .catch(() => setFirstName(null));
    }
  }, [user]);

  useEffect(() => {
    if (!circle) return;
    (async () => {
      try {
        const [rituals, posts, merci] = await Promise.all([
          fetchRituals(circle.id),
          fetchHelpPosts(circle.id),
          fetchThanks(circle.id),
        ]);
        setRitual(rituals[0] ?? null);
        setHelp(posts.slice(0, 3));
        setThanks(merci.slice(0, 3));
        setRsvps(rituals[0] ? await fetchRsvps([rituals[0].id]) : []);
      } catch {
        // Detail screens surface their own errors.
      }
    })();
  }, [circle]);

  const myRsvp = rsvps.find((r) => r.user_id === user?.id)?.status;
  const coming = rsvps.filter((r) => r.status === 'yes');

  const answer = async (status: 'yes' | 'no') => {
    if (!ritual) return;
    try {
      await setRsvp(ritual.id, status);
      setRsvps(await fetchRsvps([ritual.id]));
    } catch (e) {
      showError(e);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <LoadingOrError loading={loading} error={error} onRetry={reload} />
        {!loading && !error && !circle && <CircleGate onDone={reload} />}
        {circle && (
          <>
            <View>
              <H1>Bonjour{firstName ? ` ${firstName}` : ''}</H1>
              <Body muted>
                {circle.name}, {circle.neighbourhood}. {members.length} maman
                {members.length > 1 ? 's' : ''} dans le cercle.
              </Body>
            </View>

            <View style={styles.members}>
              {members.map((member, index) => (
                <Pressable
                  key={member.user_id}
                  onPress={() => router.push(`/profil?member=${member.user_id}` as never)}
                  style={styles.member}
                  accessibilityRole="button"
                >
                  <Avatar name={member.profile?.first_name ?? '?'} index={index} />
                  <Body>{member.profile?.first_name ?? 'Voisine'}</Body>
                  <Body muted>{member.role === 'host' ? 'Hôtesse' : 'Membre'}</Body>
                </Pressable>
              ))}
            </View>

            {members.length < 6 && (
              <Card>
                <Badge label="Ton cercle se forme" />
                <Body>
                  Il manque encore {6 - members.length} maman
                  {6 - members.length > 1 ? 's' : ''} pour un cercle complet de
                  6 à 8. Code d’invitation : {circle.invite_code}
                </Body>
                <SecondaryButton
                  label="Inviter une voisine"
                  onPress={() =>
                    Share.share({
                      message: `Je forme un petit cercle de mamans du quartier avec Le Cercle des Voisines. Rejoins-nous avec le code ${circle.invite_code} sur https://voizines.com/?source=invite-voisine`,
                    })
                  }
                />
              </Card>
            )}

            {ritual ? (
              <Card>
                <Badge label="Prochain rituel" />
                <H2>{ritual.when_label}, {ritual.title.toLowerCase()}</H2>
                <Body>
                  {ritual.meeting_point}
                  {ritual.duration_label ? `. ${ritual.duration_label}` : ''}
                  {ritual.plan_b ? `. ${ritual.plan_b}` : ''}
                </Body>
                <Body muted>
                  {coming.length
                    ? `${coming.map((r) => nameOf(r.user_id)).join(', ')} viennent.`
                    : 'Personne n’a encore répondu.'}{' '}
                  Proposé par {nameOf(ritual.created_by)}.
                </Body>
                {myRsvp === 'yes' && <Body>C’est noté. Arrive comme tu es.</Body>}
                {myRsvp === 'no' && <Body>Pas de souci. Sans justification.</Body>}
                <PrimaryButton label="Je viens" onPress={() => answer('yes')} />
                <SecondaryButton label="Je ne peux pas cette fois" onPress={() => answer('no')} />
                <SecondaryButton label="Voir les rituels" onPress={() => router.push('/rituel' as never)} />
              </Card>
            ) : (
              <Card>
                <Badge label="Prochain rituel" />
                <Body>
                  Aucun rituel planifié pour l’instant. Le premier peut être une
                  simple balade poussette.
                </Body>
                <PrimaryButton
                  label="Créer le premier rituel"
                  onPress={() => router.push('/rituel' as never)}
                />
              </Card>
            )}

            <View style={styles.actions}>
              <View style={{ flex: 1 }}>
                <PrimaryButton label="J’ai besoin" onPress={() => router.push('/entraide' as never)} />
              </View>
              <View style={{ flex: 1 }}>
                <SecondaryButton label="Je peux aider" onPress={() => router.push('/entraide' as never)} />
              </View>
            </View>

            <H2>Dans ton cercle en ce moment</H2>
            {help.length === 0 && thanks.length === 0 && (
              <Body muted>
                Rien pour l’instant, et c’est très bien. Un besoin, une
                proposition ou un merci apparaîtront ici.
              </Body>
            )}
            {help.map((post) => (
              <Card key={post.id}>
                <Badge label={post.kind === 'need' ? 'Besoin' : 'Proposition'} />
                <Body>{nameOf(post.author_id)} : {post.body}</Body>
                <Body muted>Expire en 48h, visible par ton cercle seul.</Body>
              </Card>
            ))}
            {thanks.map((t) => (
              <Card key={t.id}>
                <Badge label="Merci" />
                <Body>« {t.message} »</Body>
                <Body muted>De {nameOf(t.from_user)} à {nameOf(t.to_user)}</Body>
              </Card>
            ))}

            <SecondaryButton label="Mon profil" onPress={() => router.push('/profil' as never)} />
            <SecondaryButton label="Bon plans du quartier" onPress={() => router.push('/lieux' as never)} />
          </>
        )}
      </Screen>
      <BottomNav active="cercle" />
    </View>
  );
}

const styles = StyleSheet.create({
  members: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  member: { alignItems: 'center', width: 72, gap: 2 },
  actions: { flexDirection: 'row', gap: spacing.sm },
});
