import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Image, StyleSheet, View } from 'react-native';
import {
  Badge, Body, BottomNav, Card, Chip, H1,
  PrimaryButton, Screen, SecondaryButton,
} from '../components/ui';
import {
  CircleGate, Field, LoadingOrError, showError, useMyCircle,
} from '../components/backend-ui';
import { colors, radius, spacing } from '../constants/theme';
import { useAuth } from '../lib/auth';
import {
  closeHelpPost, createHelpPost, fetchBlockedIds, fetchHelpPosts,
  fetchHelpResponses, reportUser, respondToHelp, sendThanks,
  type HelpPost, type HelpResponse,
} from '../lib/backend';

const CATEGORIES = [
  'Course au passage', 'Repas', 'Relais d’une heure',
  'Prêt de matériel', 'Accompagnement', 'Autre',
];

export default function Entraide() {
  const { user } = useAuth();
  const { loading, circle, error, reload, nameOf } = useMyCircle();
  const [tab, setTab] = useState<'need' | 'offer'>('need');
  const [posts, setPosts] = useState<HelpPost[]>([]);
  const [responses, setResponses] = useState<HelpResponse[]>([]);
  const [blocked, setBlocked] = useState<string[]>([]);
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [draft, setDraft] = useState('');
  const [before, setBefore] = useState('');

  const load = useCallback(async () => {
    if (!circle) return;
    try {
      const list = await fetchHelpPosts(circle.id);
      setPosts(list);
      setResponses(await fetchHelpResponses(list.map((p) => p.id)));
      setBlocked(await fetchBlockedIds().catch(() => []));
    } catch (e) { showError(e); }
  }, [circle]);

  useEffect(() => { load(); }, [load]);

  const visible = posts.filter(
    (p) => p.kind === tab && !blocked.includes(p.author_id)
  );

  const publish = async () => {
    if (!circle || !draft.trim()) return;
    try {
      await createHelpPost({
        circleId: circle.id, kind: tab, category,
        body: draft, beforeLabel: before,
      });
      setDraft(''); setBefore('');
      await load();
    } catch (e) { showError(e); }
  };

  const respond = async (post: HelpPost) => {
    try {
      await respondToHelp(post.id);
      await load();
      Alert.alert('Merci', 'On vous met en lien dans le cercle.');
    } catch (e) { showError(e); }
  };

  const thank = async (post: HelpPost, toUser: string) => {
    if (!circle) return;
    try {
      await sendThanks({
        circleId: circle.id, toUser,
        message: 'Merci, tu m’as sauvée',
        helpPostId: post.id,
      });
      Alert.alert('Merci envoyé', 'La gratitude est notre monnaie.');
    } catch (e) { showError(e); }
  };

  const report = (post: HelpPost) => {
    Alert.alert('Signaler ce message ?', 'Une vraie personne le lira sous 24h.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Signaler',
        onPress: async () => {
          try {
            await reportUser({
              reportedUserId: post.author_id,
              contextType: 'help_post',
              contextId: post.id,
              reason: 'Signalé depuis l’entraide',
            });
            Alert.alert('Signalé', 'Merci, on regarde ça vite.');
          } catch (e) { showError(e); }
        },
      },
    ]);
  };

  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <Image
          source={require('../assets/images/repas.jpg')}
          style={styles.hero}
          resizeMode="cover"
          accessibilityLabel="Une voisine apporte un repas à une jeune maman"
        />
        <H1>Entraide du cercle</H1>
        <Body muted>
          Petit, concret, entre voisines qui se sont déjà rencontrées. Tout
          expire en 48h.
        </Body>
        <LoadingOrError loading={loading} error={error} onRetry={reload} />
        {!loading && !error && !circle && <CircleGate onDone={reload} />}
        {circle && (
          <>
            <View style={styles.chips}>
              <Chip label="Besoins" selected={tab === 'need'} onPress={() => setTab('need')} />
              <Chip label="Je peux offrir" selected={tab === 'offer'} onPress={() => setTab('offer')} />
            </View>

            <Card>
              <Body>{tab === 'need' ? 'De quoi as-tu besoin ?' : 'Que peux-tu offrir ?'}</Body>
              <View style={styles.chips}>
                {CATEGORIES.map((c) => (
                  <Chip key={c} label={c} selected={category === c} onPress={() => setCategory(c)} />
                ))}
              </View>
              <Field
                value={draft}
                onChangeText={setDraft}
                multiline
                placeholder={
                  tab === 'need'
                    ? 'Ex : quelqu’un passe à la pharmacie ?'
                    : 'Ex : soupe en trop ce soir'
                }
              />
              <Field
                value={before}
                onChangeText={setBefore}
                placeholder="Avant quand ? Ex. avant 18h (optionnel)"
              />
              <PrimaryButton label="Publier dans mon cercle" onPress={publish} />
            </Card>

            {visible.length === 0 && (
              <Body muted>
                {tab === 'need'
                  ? 'Aucun besoin en ce moment. Le tien peut être le premier, sans gêne.'
                  : 'Aucune proposition en ce moment. Un repas en trop, une course au passage ?'}
              </Body>
            )}

            {visible.map((post) => {
              const postResponses = responses.filter((r) => r.help_post_id === post.id);
              const mine = postResponses.some((r) => r.responder_id === user?.id);
              const isAuthor = post.author_id === user?.id;
              return (
                <Card key={post.id}>
                  <Badge label={post.category} />
                  <Body>{nameOf(post.author_id)} : {post.body}</Body>
                  <Body muted>
                    {post.before_label ? `${post.before_label}. ` : ''}
                    Expire le {new Date(post.expires_at).toLocaleDateString('fr-FR')}.
                  </Body>
                  {postResponses.length > 0 && (
                    <Body muted>
                      {postResponses.map((r) => nameOf(r.responder_id)).join(', ')}{' '}
                      {post.kind === 'need' ? 's’en occupe.' : 'est intéressée.'}
                    </Body>
                  )}
                  {isAuthor ? (
                    <>
                      {postResponses.map((r) => (
                        <SecondaryButton
                          key={r.id}
                          label={`Dire merci à ${nameOf(r.responder_id)}`}
                          onPress={() => thank(post, r.responder_id)}
                        />
                      ))}
                      <SecondaryButton
                        label="Clore ce message"
                        onPress={async () => {
                          try { await closeHelpPost(post.id); await load(); }
                          catch (e) { showError(e); }
                        }}
                      />
                    </>
                  ) : mine ? (
                    <Body>C’est pris en charge. Merci, on vous met en lien.</Body>
                  ) : (
                    <SecondaryButton
                      label={post.kind === 'need' ? 'Je m’en occupe' : 'Je prends'}
                      onPress={() => respond(post)}
                    />
                  )}
                  {!isAuthor && (
                    <SecondaryButton label="Signaler" onPress={() => report(post)} />
                  )}
                </Card>
              );
            })}

            <Body muted>
              L’entraide reste entre voisines qui se sont déjà rencontrées.
              Pas de garde d’enfant via l’app.
            </Body>
          </>
        )}
      </Screen>
      <BottomNav active="entraide" />
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { width: '100%', height: 200, borderRadius: radius.card, backgroundColor: colors.sand },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
