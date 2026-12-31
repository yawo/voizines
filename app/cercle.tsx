import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Avatar,
  Badge,
  Body,
  BottomNav,
  Card,
  H1,
  H2,
  PrimaryButton,
  Screen,
  SecondaryButton,
} from '../components/ui';
import { circle, circlePosts, members, ritual } from '../data/mock';
import { spacing } from '../constants/theme';

export default function Cercle() {
  const router = useRouter();
  const [rsvp, setRsvp] = useState<'yes' | 'no' | null>(null);

  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <View>
          <H1>Bonjour Léa</H1>
          <Body muted>
            {circle.name}. {circle.summary}.
          </Body>
        </View>

        <View style={styles.members}>
          {members.map((member, index) => (
            <Pressable
              key={member.id}
              onPress={() => router.push('/profil' as never)}
              style={styles.member}
              accessibilityRole="button"
            >
              <Avatar name={member.firstName} index={index} />
              <Body>{member.firstName}</Body>
              <Body muted>{member.distanceBand}</Body>
            </Pressable>
          ))}
        </View>

        <Card>
          <Badge label="Prochain rituel" />
          <H2>
            {ritual.when}, {ritual.title.toLowerCase()}
          </H2>
          <Body>
            {ritual.meetingPoint}. {ritual.duration}. {ritual.planB}.
          </Body>
          <Body muted>
            {ritual.coming.join(', ')} viennent. C’est {ritual.host} qui
            accueille.
          </Body>
          {rsvp === 'yes' && <Body>C’est noté. À jeudi, arrive comme tu es.</Body>}
          {rsvp === 'no' && (
            <Body>Pas de souci. On pensera à toi, sans te relancer.</Body>
          )}
          <PrimaryButton label="Je viens" onPress={() => setRsvp('yes')} />
          <SecondaryButton
            label="Je ne peux pas cette fois"
            onPress={() => setRsvp('no')}
          />
          <SecondaryButton
            label="Voir le rituel"
            onPress={() => router.push('/rituel' as never)}
          />
        </Card>

        <View style={styles.actions}>
          <View style={{ flex: 1 }}>
            <PrimaryButton
              label="J’ai besoin"
              onPress={() => router.push('/entraide' as never)}
            />
          </View>
          <View style={{ flex: 1 }}>
            <SecondaryButton
              label="Je peux aider"
              onPress={() => router.push('/entraide' as never)}
            />
          </View>
        </View>

        <H2>Le fil du cercle</H2>
        <Body muted>Seulement vos 7. Tout disparaît après 7 jours.</Body>
        {circlePosts.map((post) => (
          <Card key={post.id}>
            <Badge label={post.type} />
            <Body>
              {post.author} : {post.text}
            </Body>
            <Body muted>{post.meta}</Body>
          </Card>
        ))}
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
