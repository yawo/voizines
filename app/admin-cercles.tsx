import React, { useEffect, useState } from 'react';
import { Badge, Body, Card, H1, H2, Screen } from '../components/ui';
import { AdminNav } from '../components/admin-ui';
import {
  fetchCircleMembers, fetchVisibleCircles, type Circle,
} from '../lib/backend';

type Row = { circle: Circle; members: number };

export default function AdminCercles() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const circles = await fetchVisibleCircles();
        const withCounts = await Promise.all(
          circles.map(async (circle) => ({
            circle,
            members: (await fetchCircleMembers(circle.id).catch(() => [])).length,
          }))
        );
        setRows(withCounts);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Lecture impossible.');
      }
    })();
  }, []);

  return (
    <Screen>
      <Badge label="Admin concierge" />
      <H1>Cercles</H1>
      <Body muted>
        Cercles réels visibles par ton compte. Un cercle complet, c’est 6 à 8
        mamans qui se voient chaque semaine.
      </Body>
      <AdminNav active="cercles" />

      {error && (
        <Card>
          <Body>Lecture impossible : {error}</Body>
        </Card>
      )}
      {rows !== null && rows.length === 0 && (
        <Card>
          <Body>
            Aucun cercle visible pour ton compte. Crée le premier depuis
            l’écran Cercle, ou rejoins-en un avec son code.
          </Body>
        </Card>
      )}
      {(rows ?? []).map(({ circle, members }) => (
        <Card key={circle.id}>
          <Badge
            label={
              members >= 6 ? 'Cercle complet' : `Se forme : ${members}/6`
            }
          />
          <H2>{circle.name}</H2>
          <Body muted>
            {circle.neighbourhood}. {members} maman{members > 1 ? 's' : ''}.
            Code d’invitation : {circle.invite_code}
          </Body>
          <Body muted>
            Créé le {new Date(circle.created_at).toLocaleDateString('fr-FR')}.
          </Body>
        </Card>
      ))}
    </Screen>
  );
}
