import React, { useState } from 'react';
import { Share, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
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
import { hostChecklist } from '../data/enhancements';
import { ritual } from '../data/mock';

export default function Hote() {
  const router = useRouter();
  const [done, setDone] = useState<string[]>([]);

  const toggle = (item: string) =>
    setDone((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );

  const shareMessage = async () => {
    await Share.share({
      message:
        'Coucou les voisines, jeudi 10h balade poussette devant la médiathèque, côté parc. Plan B café si pluie. Arrivez quand vous pouvez, on attend 10 minutes. Sans pression si la nuit a été rude.',
    });
  };

  return (
    <Screen>
      <SecondaryButton label="Retour au rituel" onPress={() => router.back()} />
      <Badge label="Mode hôtesse" />
      <H1>Cette semaine, c’est toi qui accueilles</H1>
      <Body muted>
        {ritual.when}, {ritual.title.toLowerCase()}. {ritual.coming.join(', ')}{' '}
        ont dit oui. Ton rôle : accueillir, pas animer comme une pro.
      </Body>

      <Card>
        <H2>Ta check-list douce</H2>
        {hostChecklist.map((item) => (
          <View key={item} style={styles.row}>
            <Chip
              label={done.includes(item) ? 'Fait' : 'À faire'}
              selected={done.includes(item)}
              onPress={() => toggle(item)}
            />
            <View style={{ flex: 1 }}>
              <Body>{item}</Body>
            </View>
          </View>
        ))}
        <Body muted>
          {done.length} sur {hostChecklist.length}. Le reste peut attendre.
        </Body>
      </Card>

      <Card>
        <H2>Message prêt à envoyer</H2>
        <Body muted>
          Coucou les voisines, jeudi 10h balade poussette devant la
          médiathèque, côté parc. Plan B café si pluie. Arrivez quand vous
          pouvez, on attend 10 minutes. Sans pression si la nuit a été rude.
        </Body>
        <PrimaryButton label="Partager ce message" onPress={shareMessage} />
      </Card>

      <Body muted>
        Une maman ne vient pas ? Aucune relance. Elle reviendra quand elle
        pourra, et on l’accueillera pareil.
      </Body>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
