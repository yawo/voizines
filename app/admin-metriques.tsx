import React from 'react';
import { Badge, Body, Card, H1, H2, Screen } from '../components/ui';
import { AdminNav, MetricRow } from '../components/admin-ui';
import { aggregate, useAdmin } from '../lib/admin-store';
import { thresholds } from '../data/admin';

export default function AdminMetriques() {
  const { circles } = useAdmin();
  const stats = aggregate(circles);

  const criteria = [
    {
      label: 'Venue au rituel',
      valueLabel: `${stats.showUpRate}%`,
      pct: stats.showUpRate,
      targetLabel: `Continuer si plus de ${thresholds.showUpRate}% des oui viennent vraiment`,
      pass: stats.showUpRate > thresholds.showUpRate,
    },
    {
      label: 'Retour en semaine 2',
      valueLabel: `${stats.repeatRate}%`,
      pct: stats.repeatRate,
      targetLabel: `Continuer si plus de ${thresholds.repeatRate}% reviennent`,
      pass: stats.repeatRate > thresholds.repeatRate,
    },
    {
      label: 'Entraides par cercle et par semaine',
      valueLabel: `${stats.helpPerCircle}`,
      pct: (stats.helpPerCircle / thresholds.helpPerCircle) * 100,
      targetLabel: `Continuer si au moins ${thresholds.helpPerCircle} entraides abouties`,
      pass: stats.helpPerCircle >= thresholds.helpPerCircle,
    },
    {
      label: 'Tu as pu souffler, oui',
      valueLabel: `${stats.soufflerRate}%`,
      pct: stats.soufflerRate,
      targetLabel: `Continuer si au moins ${thresholds.soufflerRate}% répondent oui`,
      pass: stats.soufflerRate >= thresholds.soufflerRate,
    },
    {
      label: 'Intention de payer',
      valueLabel: `${stats.payIntentRate}%`,
      pct: stats.payIntentRate,
      targetLabel: `Continuer si au moins ${thresholds.payIntentRate}% paieraient 7,99 € ou un atelier`,
      pass: stats.payIntentRate >= thresholds.payIntentRate,
    },
  ];

  const passed = criteria.filter((c) => c.pass).length;
  const verdict =
    passed >= 4
      ? 'Signal fort : brancher Supabase et ouvrir le deuxième territoire.'
      : passed >= 2
        ? 'Signal mixte : corriger le rituel et l’hôtesse avant de recruter plus.'
        : 'Signal faible : pivoter ou arrêter. La politesse n’est pas de la demande.';

  return (
    <Screen>
      <Badge label="Admin concierge" />
      <H1>Métriques de validation</H1>
      <Body muted>
        {stats.activeCircles} cercle(s) actif(s) mesuré(s). Décision après 4
        semaines de concierge, pas avant, pas sur des impressions.
      </Body>
      <AdminNav active="metriques" />

      <Card>
        <H2>
          {passed} critère(s) sur {criteria.length}
        </H2>
        <Body>{verdict}</Body>
      </Card>

      <Card>
        {criteria.map((criterion) => (
          <MetricRow key={criterion.label} {...criterion} />
        ))}
      </Card>

      <Card>
        <H2>Par cercle</H2>
        {circles.map((circle) => (
          <Body key={circle.id}>
            {circle.name} : venue{' '}
            {circle.rsvpYes
              ? `${Math.round((circle.showedUp / circle.rsvpYes) * 100)}%`
              : 'non mesurée'}
            , entraides {circle.helpExchanges}, souffler{' '}
            {circle.soufflerTotal
              ? `${Math.round((circle.soufflerYes / circle.soufflerTotal) * 100)}%`
              : 'non mesuré'}
            .
          </Body>
        ))}
      </Card>

      <Body muted>
        Règle d’or : si les mamans adorent l’idée mais ne viennent pas deux
        fois, on ne construit pas plus de fonctionnalités. On change l’offre.
      </Body>
    </Screen>
  );
}
