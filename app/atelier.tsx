import React, { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import {
  Badge,
  Body,
  BottomNav,
  Card,
  H1,
  H2,
  PrimaryButton,
  Screen,
} from '../components/ui';
import { atelier } from '../data/mock';
import { colors, radius } from '../constants/theme';
import CreateEvent from '../components/CreateEvent';

export default function Atelier() {
  const [booked, setBooked] = useState(false);
  const [member, setMember] = useState(false);

  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <Image
          source={require('../assets/images/cafe.jpg')}
          style={styles.hero}
          resizeMode="cover"
          accessibilityLabel="Mamans et bébés autour d’une table de café"
        />
        <Badge label="Atelier du quartier" />
        <H1>{atelier.title}</H1>
        <Body>
          {atelier.when}. {atelier.places}. {atelier.host}.
        </Body>
        <Body muted>{atelier.cancellation}.</Body>

        <Card>
          <H2>{atelier.price}</H2>
          <Body muted>
            Paiement test uniquement dans ce prototype. Aucun vrai paiement
            n’est demandé.
          </Body>
          <PrimaryButton
            label={booked ? 'Place réservée, à samedi' : 'Réserver ma place'}
            onPress={() => setBooked(true)}
          />
        </Card>

        <Card>
          <Badge label="Abonnement" />
          <H2>Ton premier mois est offert</H2>
          <Body>
            Ensuite 7,99 € par mois pour garder ton cercle, les rituels chaque
            semaine et la priorité sur les ateliers. Pause ou arrêt en un tap,
            sans justification.
          </Body>
          <Body muted>
            La sécurité, le signalement et l’entraide ne sont jamais derrière
            un paywall.
          </Body>
          <PrimaryButton
            label={member ? 'C’est noté, merci' : 'Je continuerais à 7,99 €'}
            onPress={() => setMember(true)}
          />
        </Card>
        <CreateEvent kind="atelier" />
      </Screen>
      <BottomNav active="atelier" />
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
});
