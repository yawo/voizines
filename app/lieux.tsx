import React, { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import {
  Badge,
  Body,
  BottomNav,
  Card,
  Chip,
  H1,
  PrimaryButton,
  Screen,
} from '../components/ui';
import { places, Place } from '../data/enhancements';
import { PlacesMap } from '../components/PlacesMap';
import { colors, radius, spacing } from '../constants/theme';

const categories = ['Tous', 'Café', 'Parc', 'Sortie bébé', 'Pratique', 'Courses'];

export default function Lieux() {
  const [category, setCategory] = useState('Tous');
  const [items, setItems] = useState<Place[]>(places);
  const [draft, setDraft] = useState('');
  const visible =
    category === 'Tous' ? items : items.filter((p) => p.category === category);

  const suggest = () => {
    if (!draft.trim()) return;
    setItems([
      {
        id: `local-${Date.now()}`,
        name: draft.trim(),
        category: 'Café',
        distanceBand: 'près de chez toi',
        tags: ['À vérifier par le cercle'],
        recommendedBy: 'Léa',
        note: 'Suggestion en attente de validation par une autre maman.',
      },
      ...items,
    ]);
    setDraft('');
    setCategory('Tous');
  };

  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <H1>Bon plans du quartier</H1>
        <Body muted>
          Testés par ton cercle, pas par un algorithme. Table à langer,
          poussette, allaitement bienvenu : l’info qui compte vraiment.
        </Body>
        <View style={styles.chips}>
          {categories.map((item) => (
            <Chip
              key={item}
              label={item}
              selected={category === item}
              onPress={() => setCategory(item)}
            />
          ))}
        </View>

        <PlacesMap places={visible} />
        {visible.map((place) => (
          <Card key={place.id}>
            <Badge label={`${place.category}, ${place.distanceBand}`} />
            <Body>{place.name}</Body>
            <View style={styles.chips}>
              {place.tags.map((tag) => (
                <Chip key={tag} label={tag} />
              ))}
            </View>
            <Body muted>{place.note}</Body>
            <Body muted>Recommandé par {place.recommendedBy}</Body>
          </Card>
        ))}

        <Card>
          <Body>Un lieu qui t’a sauvée ? Partage-le au cercle.</Body>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Nom du lieu"
            placeholderTextColor={colors.muted}
            style={styles.input}
          />
          <PrimaryButton label="Proposer ce lieu" onPress={suggest} />
        </Card>
      </Screen>
      <BottomNav active="lieux" />
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  input: {
    backgroundColor: colors.cream,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.small,
    minHeight: 52,
    paddingHorizontal: spacing.md,
    fontSize: 16,
    color: colors.ink,
  },
});
