import React, { useEffect, useState } from 'react';
import { Badge, Body, Card, H1, H2, Screen } from '../components/ui';
import { AdminNav, MetricRow } from '../components/admin-ui';
import { fetchAdminStats, type AdminStats } from '../lib/backend';

// Validation thresholds from AGENTS.md §10 — targets, not measured data.
const THRESHOLDS = { showUpRate: 60, repeatRate: 50, helpPerCircle: 3, soufflerRate: 30, payIntentRate: 20 };

function show(value: number | null | undefined): string {
  return value === null || value === undefined ? 'non accessible' : String(value);
}

export default function AdminMetriques() {
  const [stats, setStats] = useState<AdminStats | null>(null);

  useEffect(() => {
    fetchAdminStats().then(setStats).catch(() => setStats(null));
  }, []);

  const helpPerCircle =
    stats && stats.helpOpen !== null && stats.circles
      ? Math.round((stats.helpOpen / stats.circles) * 10) / 10
      : null;

  return (
    <Screen>
      <Badge label="Admin concierge" />
      <H1>Métriques de validation</H1>
      <Body muted>
        Décision après 4 semaines de concierge, pas avant, pas sur des
        impressions. Ici, uniquement des comptes réels de la base.
      </Body>
      <AdminNav active="metriques" />

      <Card>
        <H2>Comptes réels</H2>
        <Body>Cercles visibles : {show(stats?.circles)}</Body>
        <Body>Membres : {show(stats?.members)}</Body>
        <Body>Rituels : {show(stats?.rituals)} · « je viens » : {show(stats?.rsvpYes)}</Body>
        <Body>Ateliers : {show(stats?.ateliers)}</Body>
        <Body>Entraides ouvertes : {show(stats?.helpOpen)}</Body>
        <Body>Merci envoyés : {show(stats?.thanks)}</Body>
      </Card>

      <Card>
        <H2>Objectifs à atteindre (AGENTS.md)</H2>
        <MetricRow
          label="Venue au rituel"
          valueLabel="à mesurer sur le terrain"
          pct={0}
          targetLabel={`Continuer si plus de ${THRESHOLDS.showUpRate}% des oui viennent vraiment`}
          pass={false}
        />
        <MetricRow
          label="Retour en semaine 2"
          valueLabel="à mesurer sur le terrain"
          pct={0}
          targetLabel={`Continuer si plus de ${THRESHOLDS.repeatRate}% reviennent`}
          pass={false}
        />
        <MetricRow
          label="Entraides ouvertes par cercle"
          valueLabel={helpPerCircle === null ? 'non accessible' : String(helpPerCircle)}
          pct={helpPerCircle === null ? 0 : (helpPerCircle / THRESHOLDS.helpPerCircle) * 100}
          targetLabel={`Continuer si au moins ${THRESHOLDS.helpPerCircle} entraides abouties par cercle et par semaine`}
          pass={helpPerCircle !== null && helpPerCircle >= THRESHOLDS.helpPerCircle}
        />
        <MetricRow
          label="Tu as pu souffler, oui"
          valueLabel="réponses dans les rituels"
          pct={0}
          targetLabel={`Continuer si au moins ${THRESHOLDS.soufflerRate}% répondent oui`}
          pass={false}
        />
        <MetricRow
          label="Intention de payer"
          valueLabel="à tester en concierge"
          pct={0}
          targetLabel={`Continuer si au moins ${THRESHOLDS.payIntentRate}% paieraient 7,99 € ou un atelier`}
          pass={false}
        />
      </Card>

      <Body muted>
        Règle d’or : si les mamans adorent l’idée mais ne viennent pas deux
        fois, on ne construit pas plus de fonctionnalités. On change l’offre.
      </Body>
    </Screen>
  );
}
