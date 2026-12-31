import React from 'react';
import { Badge, Body, Card, H1, H2, Screen } from '../components/ui';
import { AdminNav, Stepper } from '../components/admin-ui';
import { useAdmin } from '../lib/admin-store';
import { AdminCircle, thresholds } from '../data/admin';

function health(circle: AdminCircle) {
  if (circle.rsvpYes === 0) return 'Nouveau, premier rituel à planifier';
  const showUp = (circle.showedUp / circle.rsvpYes) * 100;
  if (showUp > thresholds.showUpRate && circle.helpExchanges >= thresholds.helpPerCircle)
    return 'Sain';
  if (showUp >= 40) return 'À surveiller';
  return 'Risque, appeler l’hôtesse';
}

export default function AdminCercles() {
  const { circles, updateCircle } = useAdmin();

  return (
    <Screen>
      <Badge label="Admin concierge" />
      <H1>Cercles</H1>
      <Body muted>
        Note la venue réelle après chaque rituel. C’est ce chiffre, pas les
        inscriptions, qui décide si le produit existe.
      </Body>
      <AdminNav active="cercles" />

      {circles.map((circle) => (
        <Card key={circle.id}>
          <Badge label={health(circle)} />
          <H2>{circle.name}</H2>
          <Body muted>
            {circle.neighbourhood}, bébés {circle.ageBand}, hôtesse{' '}
            {circle.hostName}. {circle.ritualLabel}.
          </Body>
          <Body>{circle.members.join(', ')}</Body>

          <Stepper
            label="Ont dit oui au rituel"
            value={circle.rsvpYes}
            max={circle.members.length}
            onChange={(value) =>
              updateCircle(circle.id, {
                rsvpYes: value,
                showedUp: Math.min(circle.showedUp, value),
              })
            }
          />
          <Stepper
            label="Sont vraiment venues"
            value={circle.showedUp}
            max={circle.rsvpYes}
            onChange={(value) => updateCircle(circle.id, { showedUp: value })}
          />
          <Stepper
            label="Entraides cette semaine"
            value={circle.helpExchanges}
            max={30}
            onChange={(value) => updateCircle(circle.id, { helpExchanges: value })}
          />
          <Stepper
            label="Ont répondu à : tu as pu souffler ?"
            value={circle.soufflerTotal}
            max={circle.members.length}
            onChange={(value) =>
              updateCircle(circle.id, {
                soufflerTotal: value,
                soufflerYes: Math.min(circle.soufflerYes, value),
              })
            }
          />
          <Stepper
            label="Ont répondu oui"
            value={circle.soufflerYes}
            max={circle.soufflerTotal}
            onChange={(value) => updateCircle(circle.id, { soufflerYes: value })}
          />
          <Body muted>
            Venue :{' '}
            {circle.rsvpYes
              ? `${Math.round((circle.showedUp / circle.rsvpYes) * 100)}%`
              : 'pas encore mesurée'}
            . Retour semaine 2 : {circle.repeatRate}%. Intention de payer :{' '}
            {circle.payIntentRate}%.
          </Body>
        </Card>
      ))}
    </Screen>
  );
}
