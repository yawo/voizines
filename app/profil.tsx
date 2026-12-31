import React from 'react';
import { Alert, StyleSheet, View } from 'react-native';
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
import { members } from '../data/mock';
import { spacing } from '../constants/theme';

export default function Profil() {
  const router = useRouter();
  const member = members[1];

  return (
    <Screen>
      <SecondaryButton label="Retour au cercle" onPress={() => router.back()} />
      <View style={styles.header}>
        <Avatar name={member.firstName} index={1} />
        <View>
          <H1>{member.firstName}</H1>
          <Body muted>
            Quartier Centre, {member.distanceBand} à pied, bébé{' '}
            {member.babyAgeBand}
          </Body>
        </View>
      </View>
      <Badge label="Maman vérifiée" />

      <H2>Ce qui lui ferait du bien</H2>
      <View style={styles.chips}>
        {member.needs.map((need) => (
          <Chip key={need} label={need} />
        ))}
      </View>

      <H2>Ce qu’elle peut offrir</H2>
      <View style={styles.chips}>
        {member.offers.map((offer) => (
          <Chip key={offer} label={offer} />
        ))}
      </View>

      <Card>
        <Body>{member.thanksCount} mercis reçus dans le cercle</Body>
        {member.lastThanks && <Body muted>“{member.lastThanks}”</Body>}
      </Card>

      <PrimaryButton
        label="Proposer une balade"
        onPress={() =>
          Alert.alert('Proposition envoyée', 'Nadia pourra accepter ou non, sans pression.')
        }
      />
      <SecondaryButton
        label="Signaler"
        onPress={() =>
          Alert.alert(
            'Signaler',
            'Notre équipe lit chaque signalement sous 24h. Ton identité n’est pas partagée.'
          )
        }
      />
      <SecondaryButton
        label="Bloquer"
        onPress={() =>
          Alert.alert('Bloquer Nadia ?', 'Elle ne verra plus tes publications.')
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
