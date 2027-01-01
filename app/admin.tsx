import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Badge, Body, Card, H1, H2, Screen, SecondaryButton } from '../components/ui';
import { AdminNav } from '../components/admin-ui';
import { Shortcut } from '../components/enhancements';
import { spacing } from '../constants/theme';
import { fetchAdminStats, type AdminStats } from '../lib/backend';

function show(value: number | null): string {
  return value === null ? 'non accessible' : String(value);
}

export default function Admin() {
  const router = useRouter();
  const [stats, setStats] = useState<AdminStats | null>(null);

  useEffect(() => {
    fetchAdminStats().then(setStats).catch(() => setStats(null));
  }, []);

  return (
    <Screen>
      <Badge label="Admin concierge" />
      <H1>Ton cockpit de validation</H1>
      <Body muted>
        Chiffres réels de la base, limités à ce que ton compte a le droit de
        lire. La liste d’attente n’est pas lisible depuis l’app : elle se
        consulte dans Supabase.
      </Body>
      <AdminNav active="admin" />

      <View style={styles.grid}>
        <Shortcut
          title={`${show(stats?.waitlist ?? null)} en attente`}
          subtitle="Liste d’attente : lecture réservée à Supabase"
          onPress={() => router.push('/admin-attente' as never)}
        />
        <Shortcut
          title={`${show(stats?.circles ?? null)} cercle(s) visible(s)`}
          subtitle={`${show(stats?.members ?? null)} membre(s) au total`}
          onPress={() => router.push('/admin-cercles' as never)}
        />
      </View>

      <Card>
        <H2>Activité réelle</H2>
        <Body>Rituels créés : {show(stats?.rituals ?? null)}</Body>
        <Body>Réponses « je viens » : {show(stats?.rsvpYes ?? null)}</Body>
        <Body>Ateliers créés : {show(stats?.ateliers ?? null)}</Body>
        <Body>Entraides ouvertes : {show(stats?.helpOpen ?? null)}</Body>
        <Body>Merci envoyés : {show(stats?.thanks ?? null)}</Body>
        <Body>Profils lisibles par ton compte : {show(stats?.profiles ?? null)}</Body>
      </Card>

      <SecondaryButton
        label="Retour à l’app maman"
        onPress={() => router.replace('/cercle' as never)}
      />
      <Body muted>
        Aucun chiffre inventé : « non accessible » veut dire que la sécurité
        de la base bloque cette lecture pour ton compte.
      </Body>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', gap: spacing.sm },
});
