import React, { useState } from 'react';
import { Alert, Image, Share, StyleSheet, View } from 'react-native';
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
import { ritual } from '../data/mock';
import { addRitualToCalendar } from '../lib/calendar';
import { colors, radius } from '../constants/theme';
import CreateEvent from '../components/CreateEvent';

export default function Rituel() {
  const [rsvp, setRsvp] = useState<string | null>(null);
  const [felt, setFelt] = useState<string | null>(null);
  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <Image
          source={require('../assets/images/cercle.jpg')}
          style={styles.hero}
          resizeMode="cover"
        />
        <Badge label="Rituel de la semaine" />
        <H1>{ritual.when}, balade poussette</H1>
        <Body>
          {ritual.meetingPoint}. {ritual.duration}. {ritual.planB}.
        </Body>
        <Body muted>
          Cette semaine, c’est {ritual.host} qui accueille. Lieu visible
          seulement par ton cercle.
        </Body>
        <Card>
          <Body>{ritual.coming.join(', ')} viennent déjà.</Body>
          {ritual.practical.map((item) => (
            <Body key={item} muted>{item}</Body>
          ))}
        </Card>
        {rsvp === 'yes' && <Body>C’est noté. À jeudi, arrive comme tu es.</Body>}
        {rsvp === 'no' && <Body>Pas de souci. Sans justification.</Body>}
        <PrimaryButton label="Je viens" onPress={() => setRsvp('yes')} />
        <SecondaryButton
          label="Je ne peux pas cette fois"
          onPress={() => setRsvp('no')}
        />
        <Body muted>Sans justification. On sait comment sont les nuits.</Body>
        <SecondaryButton
          label="Ajouter à mon agenda"
          onPress={async () => {
            const r = await addRitualToCalendar().catch(() => 'error');
            Alert.alert('Agenda', r === 'added' ? 'Rituel ajouté, rappel une heure avant.' : r === 'web' ? 'Disponible dans l\'application Android.' : 'Permission agenda refusée.');
          }}
        />
        {felt && (
          <Card>
            <Body>On a marché, on a soufflé.</Body>
            <Body muted>Le Cercle des Voisines, des voisines, pas un énième groupe.</Body>
            <SecondaryButton
              label="Partager ce moment"
              onPress={() => Share.share({ message: 'On a marché, on a soufflé. Je rejoins un petit cercle de mamans du quartier, balade poussette chaque semaine. https://voizines.com/?source=rituel' })}
            />
          </Card>
        )}
        <Card>
          <Body>Après la balade, on te demandera juste : tu as pu souffler ?</Body>
          <View style={styles.chips}>
            {['Oui', 'Un peu', 'Pas cette fois'].map((option) => (
              <Chip
                key={option}
                label={option}
                selected={felt === option}
                onPress={() => setFelt(option)}
              />
            ))}
          </View>
          {felt && <Body muted>Merci. C’est notre mesure la plus importante.</Body>}
        </Card>
        <CreateEvent kind="rituel" />
      </Screen>
      <BottomNav active="rituel" />
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    width: '100%',
    height: 220,
    borderRadius: radius.card,
    backgroundColor: colors.sand,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
