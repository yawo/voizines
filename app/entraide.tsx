import React, { useState } from 'react';
import { Image, StyleSheet, TextInput, View } from 'react-native';
import {
  Badge,
  Body,
  BottomNav,
  Card,
  Chip,
  H1,
  PrimaryButton,
  Screen,
  SecondaryButton,
} from '../components/ui';
import { helpPosts, HelpPost } from '../data/mock';
import { colors, radius, spacing } from '../constants/theme';

export default function Entraide() {
  const [tab, setTab] = useState<'need' | 'offer'>('need');
  const [posts, setPosts] = useState<HelpPost[]>(helpPosts);
  const [taken, setTaken] = useState<string[]>([]);
  const [draft, setDraft] = useState('');

  const visible = posts.filter((post) => post.kind === tab);

  const addPost = () => {
    if (!draft.trim()) return;
    setPosts([
      {
        id: `local-${Date.now()}`,
        author: 'Léa',
        kind: tab,
        category: tab === 'need' ? 'Besoin' : 'Proposition',
        text: draft.trim(),
        before: 'À préciser ensemble',
        expiresIn: 'Expire dans 48h',
      },
      ...posts,
    ]);
    setDraft('');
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

        <View style={styles.chips}>
          <Chip
            label="Besoins"
            selected={tab === 'need'}
            onPress={() => setTab('need')}
          />
          <Chip
            label="Je peux offrir"
            selected={tab === 'offer'}
            onPress={() => setTab('offer')}
          />
        </View>

        <Card>
          <Body>
            {tab === 'need' ? 'De quoi as-tu besoin ?' : 'Que peux-tu offrir ?'}
          </Body>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder={
              tab === 'need'
                ? 'Ex : quelqu’un passe à la pharmacie ?'
                : 'Ex : soupe en trop ce soir'
            }
            placeholderTextColor={colors.muted}
            style={styles.input}
            multiline
          />
          <PrimaryButton label="Publier dans mon cercle" onPress={addPost} />
        </Card>

        {visible.map((post) => (
          <Card key={post.id}>
            <Badge label={post.category} />
            <Body>
              {post.author} : {post.text}
            </Body>
            <Body muted>
              {post.before}. {post.expiresIn}.
            </Body>
            {taken.includes(post.id) ? (
              <Body>C’est pris en charge. Merci, on vous met en lien.</Body>
            ) : (
              <SecondaryButton
                label={post.kind === 'need' ? 'Je m’en occupe' : 'Je prends'}
                onPress={() => setTaken([...taken, post.id])}
              />
            )}
          </Card>
        ))}

        <Body muted>
          L’entraide reste entre voisines qui se sont déjà rencontrées. Pas de
          garde d’enfant via l’app.
        </Body>
      </Screen>
      <BottomNav active="entraide" />
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    width: '100%',
    height: 200,
    borderRadius: radius.card,
    backgroundColor: colors.sand,
  },
  chips: { flexDirection: 'row', gap: spacing.sm },
  input: {
    backgroundColor: colors.cream,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.small,
    minHeight: 56,
    padding: spacing.md,
    fontSize: 16,
    color: colors.ink,
  },
});
