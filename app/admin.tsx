import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Badge, Body, Card, H1, H2, Screen, SecondaryButton } from '../components/ui';
import { AdminNav, MetricRow } from '../components/admin-ui';
import { Shortcut } from '../components/enhancements';
import { aggregate, useAdmin } from '../lib/admin-store';
import { thresholds } from '../data/admin';
import { spacing } from '../constants/theme';

export default function Admin() {
  const router = useRouter();
  const { candidates, circles } = useAdmin();
  const stats = aggregate(circles);
  const unverified = candidates.filter((c) => !c.verified);
  const waitingLong = candidates.filter((c) => c.waitingDays >= 14);
  const atRisk = circles.filter(
    (c) => c.rsvpYes > 0 && (c.showedUp / c.rsvpYes) * 100 < thresholds.showUpRate
  );

  return (
    <Screen>
      <Badge label="Admin concierge, démo" />
      <H1>Ton cockpit de validation</H1>
      <Body muted>
        Former les cercles à la main, suivre la venue réelle, décider avec les
        chiffres. En production, cet écran est réservé à ton compte admin.
      </Body>
      <AdminNav active="admin" />

      <View style={styles.grid}>
        <Shortcut
          title={`${candidates.length} en attente`}
          subtitle={`${unverified.length} à vérifier, ${waitingLong.length} depuis 14 jours ou plus`}
          onPress={() => router.push('/admin-attente' as never)}
        />
        <Shortcut
          title={`${circles.length} cercles`}
          subtitle={`${stats.activeCircles} actifs, ${atRisk.length} à risque`}
          onPress={() => router.push('/admin-cercles' as never)}
        />
      </View>

      <Card>
        <H2>Signaux de la semaine</H2>
        <MetricRow
          label="Venue au rituel"
          valueLabel={`${stats.showUpRate}%`}
          pct={stats.showUpRate}
          targetLabel={`Objectif : plus de ${thresholds.showUpRate}% des oui`}
          pass={stats.showUpRate > thresholds.showUpRate}
        />
        <MetricRow
          label="Tu as pu souffler ?"
          valueLabel={`${stats.soufflerRate}% de oui`}
          pct={stats.soufflerRate}
          targetLabel={`Objectif : au moins ${thresholds.soufflerRate}%`}
          pass={stats.soufflerRate >= thresholds.soufflerRate}
        />
        <MetricRow
          label="Entraides par cercle"
          valueLabel={`${stats.helpPerCircle} / semaine`}
          pct={(stats.helpPerCircle / thresholds.helpPerCircle) * 100}
          targetLabel={`Objectif : au moins ${thresholds.helpPerCircle}`}
          pass={stats.helpPerCircle >= thresholds.helpPerCircle}
        />
      </Card>

      {(unverified.length > 0 || atRisk.length > 0 || waitingLong.length > 0) && (
        <Card>
          <H2>À traiter</H2>
          {unverified.map((c) => (
            <Body key={c.id}>
              Vérifier {c.firstName}, {c.neighbourhood}, via {c.source}.
            </Body>
          ))}
          {atRisk.map((c) => (
            <Body key={c.id}>
              {c.name} : venue faible. Appeler l’hôtesse {c.hostName} avant de
              recruter plus.
            </Body>
          ))}
          {waitingLong.map((c) => (
            <Body key={c.id}>
              {c.firstName} attend depuis {c.waitingDays} jours. Un message
              honnête vaut mieux qu’un silence.
            </Body>
          ))}
        </Card>
      )}

      <SecondaryButton
        label="Retour à l’app maman"
        onPress={() => router.replace('/cercle' as never)}
      />
      <Body muted>
        Démo locale : les données vivent dans l’app et repartent à zéro au
        redémarrage. Phase 2 : Supabase, rôle admin, journal d’actions.
      </Body>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', gap: spacing.sm },
});
