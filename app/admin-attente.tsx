import React, { useEffect, useState } from 'react';
import { Badge, Body, Card, H1, H2, Screen } from '../components/ui';
import { AdminNav } from '../components/admin-ui';
import { fetchAdminStats } from '../lib/backend';

export default function AdminAttente() {
  const [waitlist, setWaitlist] = useState<number | null | undefined>(undefined);

  useEffect(() => {
    fetchAdminStats()
      .then((s) => setWaitlist(s.waitlist))
      .catch(() => setWaitlist(null));
  }, []);

  return (
    <Screen>
      <Badge label="Admin concierge" />
      <H1>Liste d’attente</H1>
      <AdminNav active="attente" />
      <Card>
        <H2>
          {waitlist === undefined
            ? 'On vérifie l’accès…'
            : waitlist === null
              ? 'Non lisible depuis l’app'
              : `${waitlist} inscription(s)`}
        </H2>
        <Body>
          Par sécurité, personne ne peut lire la liste d’attente depuis
          l’application : les mamans y laissent un contact, pas un profil
          public. Pour former les cercles à la main, ouvre la table
          « waitlist » dans le tableau de bord Supabase, puis partage un code
          d’invitation de cercle aux mamans choisies.
        </Body>
        <Body muted>
          Règle de formation : 6 à 8 mamans, même quartier, même stade de
          bébé, une hôtesse chaude et fiable par cercle.
        </Body>
      </Card>
    </Screen>
  );
}
