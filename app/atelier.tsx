import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Image, StyleSheet, View } from 'react-native';
import {
  Badge, Body, BottomNav, Card, H1, H2,
  PrimaryButton, Screen, SecondaryButton,
} from '../components/ui';
import {
  CircleGate, Field, LoadingOrError, showError, useMyCircle,
} from '../components/backend-ui';
import { colors, radius } from '../constants/theme';
import { useAuth } from '../lib/auth';
import {
  createAtelier, fetchAteliers, fetchBookings, setBooking,
  type Atelier as AtelierRow, type Booking,
} from '../lib/backend';

export default function Atelier() {
  const { user } = useAuth();
  const { loading, circle, error, reload, nameOf } = useMyCircle();
  const [ateliers, setAteliers] = useState<AtelierRow[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [member, setMember] = useState(false);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [when, setWhen] = useState('');
  const [place, setPlace] = useState('');
  const [price, setPrice] = useState('');
  const [note, setNote] = useState('');

  const load = useCallback(async () => {
    if (!circle) return;
    try {
      const list = await fetchAteliers(circle.id);
      setAteliers(list);
      setBookings(await fetchBookings(list.map((a) => a.id)));
    } catch (e) { showError(e); }
  }, [circle]);

  useEffect(() => { load(); }, [load]);

  const book = async (atelier: AtelierRow, status: 'booked' | 'cancelled') => {
    try {
      await setBooking(atelier.id, status);
      await load();
    } catch (e) { showError(e); }
  };

  const create = async () => {
    if (!circle) return;
    if (!title.trim() || !when.trim() || !place.trim()) {
      Alert.alert('Il manque un détail', 'Titre, quand et lieu.');
      return;
    }
    try {
      await createAtelier({
        circleId: circle.id, title, whenLabel: when, place,
        priceLabel: price, note,
      });
      setTitle(''); setWhen(''); setPlace(''); setPrice(''); setNote('');
      setOpen(false);
      await load();
      Alert.alert('C’est créé', 'Ton cercle peut réserver.');
    } catch (e) { showError(e); }
  };

  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <Image
          source={require('../assets/images/cafe.jpg')}
          style={styles.hero}
          resizeMode="cover"
          accessibilityLabel="Mamans et bébés autour d’une table de café"
        />
        <Badge label="Ateliers du quartier" />
        <H1>Des moments pour toi</H1>
        <LoadingOrError loading={loading} error={error} onRetry={reload} />
        {!loading && !error && !circle && <CircleGate onDone={reload} />}
        {circle && (
          <>
            {ateliers.length === 0 && (
              <Card>
                <Body>
                  Aucun atelier proposé pour l’instant. Pilates poussette,
                  portage, café journaling : propose le premier à ton cercle.
                </Body>
              </Card>
            )}
            {ateliers.map((atelier) => {
              const mine = bookings.find(
                (b) => b.atelier_id === atelier.id && b.user_id === user?.id
              );
              const booked = bookings.filter(
                (b) => b.atelier_id === atelier.id && b.status === 'booked'
              );
              const full =
                atelier.capacity != null && booked.length >= atelier.capacity;
              return (
                <Card key={atelier.id}>
                  <H2>{atelier.title}</H2>
                  <Body>
                    {atelier.when_label}. {atelier.place}.
                  </Body>
                  {!!atelier.note && <Body muted>{atelier.note}</Body>}
                  <Body muted>
                    Proposé par {nameOf(atelier.created_by)}.{' '}
                    {booked.length} réservation{booked.length > 1 ? 's' : ''}
                    {atelier.capacity ? ` sur ${atelier.capacity} places` : ''}.
                  </Body>
                  {!!atelier.price_label && <H2>{atelier.price_label}</H2>}
                  <Body muted>
                    Aucun paiement dans l’app pour l’instant : tu réserves ta
                    place, le règlement se fait sur place.
                  </Body>
                  {mine?.status === 'booked' ? (
                    <>
                      <Body>Place réservée. Annulation libre, sans justification.</Body>
                      <SecondaryButton
                        label="Annuler ma réservation"
                        onPress={() => book(atelier, 'cancelled')}
                      />
                    </>
                  ) : (
                    <PrimaryButton
                      label={full ? 'Complet' : 'Réserver ma place'}
                      onPress={() => !full && book(atelier, 'booked')}
                    />
                  )}
                </Card>
              );
            })}

            {!open ? (
              <PrimaryButton label="Créer un atelier" onPress={() => setOpen(true)} />
            ) : (
              <Card>
                <H2>Créer un atelier</H2>
                <Field value={title} onChangeText={setTitle} placeholder="Titre, ex. Pilates poussette" />
                <Field value={when} onChangeText={setWhen} placeholder="Quand, ex. Samedi 10h30" />
                <Field value={place} onChangeText={setPlace} placeholder="Lieu (jamais ton adresse)" />
                <Field value={price} onChangeText={setPrice} placeholder="Prix, ex. 18 € (optionnel)" />
                <Field value={note} onChangeText={setNote} placeholder="Petit mot pour ton cercle" />
                <PrimaryButton label="Publier pour mon cercle" onPress={create} />
                <SecondaryButton label="Annuler" onPress={() => setOpen(false)} />
              </Card>
            )}

            <Card>
              <Badge label="Abonnement" />
              <H2>Ton premier mois est offert</H2>
              <Body>
                Ensuite 7,99 € par mois pour garder ton cercle, les rituels
                chaque semaine et la priorité sur les ateliers. Pause ou arrêt
                en un tap, sans justification.
              </Body>
              <Body muted>
                La sécurité, le signalement et l’entraide ne sont jamais
                derrière un paywall.
              </Body>
              <PrimaryButton
                label={member ? 'C’est noté, merci' : 'Je continuerais à 7,99 €'}
                onPress={() => setMember(true)}
              />
            </Card>
          </>
        )}
      </Screen>
      <BottomNav active="atelier" />
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { width: '100%', height: 220, borderRadius: radius.card, backgroundColor: colors.sand },
});
