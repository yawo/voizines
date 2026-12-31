import React, { useState } from 'react';
import { Image, StyleSheet, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Body,
  Card,
  Chip,
  H1,
  H2,
  PrimaryButton,
  Screen,
  SecondaryButton,
} from '../components/ui';
import { colors, radius, spacing } from '../constants/theme';
import { useAuth } from '../lib/auth';
import {
  ageBandFromOnboarding,
  saveProfileDraft,
  upsertOwnProfile,
} from '../lib/profile';

const steps = [
  { key: 'welcome', title: 'Des voisines, pas un énième groupe.' },
  { key: 'name', title: 'Comment on t’appelle ?' },
  { key: 'area', title: 'Ton quartier' },
  { key: 'age', title: 'Ton bébé a...' },
  { key: 'needs', title: 'Cette semaine, ce qui te ferait du bien' },
  { key: 'offers', title: 'Et toi, tu pourrais offrir...' },
  { key: 'verify', title: 'Un cercle sûr, dès le début' },
] as const;

const options: Record<string, string[]> = {
  area: ['Centre', 'Gare', 'Parc', 'Écoles', 'Haut du quartier'],
  age: ['0-3 mois', '4-6 mois', '7-12 mois', '13-18 mois', 'J’attends un bébé'],
  needs: [
    'Marcher et parler',
    'Souffler une heure',
    'Un coup de main concret',
    'Des réponses sans jugement',
    'Juste ne plus être seule',
  ],
  offers: [
    'Un repas en trop',
    'Une course au passage',
    'Une balade à deux',
    'Écouter',
    'Prêter du matériel',
  ],
};

export default function Onboarding() {
  const router = useRouter();
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [firstName, setFirstName] = useState('');
  const [selected, setSelected] = useState<Record<string, string[]>>({});
  const current = steps[step];

  const toggle = (key: string, value: string, multi: boolean) => {
    setSelected((prev) => {
      const list = prev[key] ?? [];
      if (!multi) return { ...prev, [key]: [value] };
      return {
        ...prev,
        [key]: list.includes(value)
          ? list.filter((item) => item !== value)
          : [...list, value],
      };
    });
  };

  const next = async () => {
    if (step === steps.length - 1) {
      const draft = {
        first_name: firstName.trim() || 'Voisine',
        neighbourhood: selected.area?.[0] ?? 'Centre',
        baby_age_band: ageBandFromOnboarding(selected.age?.[0]),
        needs: selected.needs ?? [],
        offers: selected.offers ?? [],
      };
      if (user) {
        await upsertOwnProfile(user.id, draft);
        router.replace('/cercle' as never);
      } else {
        // Answers stay on this phone until login, then save as profile.
        await saveProfileDraft(draft);
        router.replace({
          pathname: '/connexion',
          params: { next: '/cercle' },
        } as never);
      }
      return;
    }
    setStep(step + 1);
  };

  return (
    <Screen>
      {step === 0 && (
        <Image
          source={require('../assets/images/cercle.jpg')}
          style={styles.hero}
          resizeMode="cover"
          accessibilityLabel="Mamans avec poussettes dans une rue de quartier"
        />
      )}

      <View style={styles.dots}>
        {steps.map((item, index) => (
          <View
            key={item.key}
            style={[styles.dot, index <= step && styles.dotActive]}
          />
        ))}
      </View>

      <H1>{current.title}</H1>

      {current.key === 'welcome' && (
        <>
          <Body>
            6 à 8 mamans près de chez toi, au même stade, qui se voient chaque
            semaine et s’entraident pour de vrai.
          </Body>
          <Body muted>2 minutes. Aucune photo de ton bébé demandée.</Body>
        </>
      )}

      {current.key === 'name' && (
        <>
          <TextInput
            value={firstName}
            onChangeText={setFirstName}
            placeholder="Ton prénom"
            placeholderTextColor={colors.muted}
            style={styles.input}
            autoCapitalize="words"
          />
          <Body muted>Juste ton prénom. Pas de nom de famille dans le cercle.</Body>
        </>
      )}

      {(current.key === 'area' || current.key === 'age') && (
        <>
          <View style={styles.chips}>
            {options[current.key].map((option) => (
              <Chip
                key={option}
                label={option}
                selected={(selected[current.key] ?? []).includes(option)}
                onPress={() => toggle(current.key, option, false)}
              />
            ))}
          </View>
          {current.key === 'area' && (
            <Body muted>
              On ne montre jamais ton adresse. Juste ton quartier et un temps
              de marche.
            </Body>
          )}
        </>
      )}

      {(current.key === 'needs' || current.key === 'offers') && (
        <View style={styles.chips}>
          {options[current.key].map((option) => (
            <Chip
              key={option}
              label={option}
              selected={(selected[current.key] ?? []).includes(option)}
              onPress={() => toggle(current.key, option, true)}
            />
          ))}
        </View>
      )}

      {current.key === 'verify' && (
        <Card>
          <H2>On vérifie chaque maman à la main</H2>
          <Body>
            Au début, c’est ce qui rend le cercle sûr. Code d’invitation de la
            PMI, d’une pharmacie ou d’un café partenaire, ou court échange
            avec notre équipe.
          </Body>
          <Body muted>
            Ton adresse exacte et les infos de ton bébé ne sont jamais
            partagées.
          </Body>
        </Card>
      )}

      <PrimaryButton
        label={
          step === 0
            ? 'Trouver mon cercle'
            : step === steps.length - 1
              ? 'Voir mon cercle'
              : 'Continuer'
        }
        onPress={next}
      />
      {step > 0 && (
        <SecondaryButton label="Retour" onPress={() => setStep(step - 1)} />
      )}
      {step === 0 && (
        <SecondaryButton
          label="Rejoindre la liste d’attente"
          onPress={() => router.push('/liste' as never)}
        />
      )}
      {step === 0 && (
        <SecondaryButton
          label="J’ai déjà un compte"
          onPress={() => router.push('/connexion' as never)}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    width: '100%',
    height: 300,
    borderRadius: radius.card,
    backgroundColor: colors.sand,
  },
  dots: { flexDirection: 'row', gap: 6 },
  dot: {
    width: 22,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.line,
  },
  dotActive: { backgroundColor: colors.terracotta },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  input: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.small,
    minHeight: 56,
    paddingHorizontal: spacing.md,
    fontSize: 18,
    color: colors.ink,
  },
});
