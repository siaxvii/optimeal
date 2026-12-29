import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Banner } from '@/components/ui/banner';
import { BasketProgress } from '@/components/ui/basket-progress';
import { Chip } from '@/components/ui/chip';
import { Icon, iconNames } from '@/components/ui/icon';
import { IngredientRow } from '@/components/ui/ingredient-row';
import { ListRow } from '@/components/ui/list-row';
import { MacroStat } from '@/components/ui/macro-stat';
import { MealRow } from '@/components/ui/meal-row';
import { OnboardingHeader } from '@/components/ui/onboarding-header';
import { OptionRow } from '@/components/ui/option-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { ProgressBar } from '@/components/ui/progress-bar';
import { RecipeTile } from '@/components/ui/recipe-tile';
import { ShoppingRow } from '@/components/ui/shopping-row';
import { TabBar, type TabName } from '@/components/ui/tab-bar';
import { Tabs } from '@/components/ui/tabs';
import { TextButton } from '@/components/ui/text-button';
import { TextField } from '@/components/ui/text-field';
import { ToggleRow } from '@/components/ui/toggle-row';
import { WeekMealRow } from '@/components/ui/week-meal-row';
import { Colors, Typography, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const salmon = require('@/assets/images/welcome/salmon-bowl.png');
const tofu = require('@/assets/images/welcome/tofu-stir-fry.png');
const pasta = require('@/assets/images/welcome/shrimp-pesto-pasta.png');

const figmaColors = (Object.keys(Colors.light) as ThemeColor[]).filter((name) =>
  /^(bg|brand|text(Ink|Muted|OnDark|Heading|Accent)|line|macro|status)/.test(name),
);
const recipeTabs = ['Ingredients', 'Steps'] as const;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <ThemedText type="caption" themeColor="textMuted">
        {title}
      </ThemedText>
      {children}
    </View>
  );
}

/** Every design system piece on one screen, for checking against Figma. Open it at /components. */
export default function ComponentsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [vegetarian, setVegetarian] = useState(true);
  const [option, setOption] = useState(true);
  const [setting, setSetting] = useState(true);
  const [checked, setChecked] = useState(true);
  const [recipeTab, setRecipeTab] = useState<(typeof recipeTabs)[number]>('Ingredients');
  const [tab, setTab] = useState<TabName>('Week');
  const [step, setStep] = useState(3);
  const [text, setText] = useState('Value');

  return (
    <View style={[styles.screen, { backgroundColor: theme.bgCanvas }]}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 24 }]}>
        <ThemedText type="displayXL" themeColor="textHeading">
          Components
        </ThemedText>

        <Section title="Colors">
          <View style={styles.wrap}>
            {figmaColors.map((name) => (
              <View key={name} style={styles.color}>
                <View
                  style={[
                    styles.swatch,
                    { backgroundColor: theme[name], borderColor: theme.lineStrong },
                  ]}
                />
                <ThemedText type="caption" themeColor="textInk">
                  {name}
                </ThemedText>
              </View>
            ))}
          </View>
        </Section>

        <Section title="Text styles">
          {(Object.keys(Typography) as (keyof typeof Typography)[]).map((type) => (
            <ThemedText key={type} type={type} themeColor="textInk">
              {type}
            </ThemedText>
          ))}
        </Section>

        <Section title="Icon">
          <View style={styles.wrap}>
            {iconNames.map((name) => (
              <Icon key={name} name={name} />
            ))}
          </View>
        </Section>

        <Section title="PrimaryButton and TextButton">
          <PrimaryButton label="Generate week" />
          <PrimaryButton label="Get started" variant="mint" />
          <TextButton label="Label" />
        </Section>

        <Section title="Chip">
          <View style={styles.wrap}>
            <Chip
              label="Vegetarian"
              selected={vegetarian}
              onPress={() => setVegetarian(!vegetarian)}
            />
            <Chip
              label="Everything"
              selected={!vegetarian}
              onPress={() => setVegetarian(!vegetarian)}
            />
          </View>
        </Section>

        <Section title="MealRow and WeekMealRow">
          <MealRow
            slot="Dinner"
            name="Lemon salmon bowl"
            meta="610 calories, 42 g protein"
            photo={salmon}
            onSwap={() => {}}
          />
          <WeekMealRow
            meal="Lunch"
            name="Shrimp pesto pasta"
            detail="25 min, 560 calories"
            photo={pasta}
            onSwap={() => {}}
          />
        </Section>

        <Section title="RecipeTile">
          <View style={styles.grid}>
            <View style={styles.cell}>
              <RecipeTile name="Sesame tofu stir-fry" meta="25 min, 28 g protein" photo={tofu} />
            </View>
            <View style={styles.cell}>
              <RecipeTile name="Shrimp pesto pasta" meta="25 min, 34 g protein" photo={pasta} />
            </View>
          </View>
        </Section>

        <Section title="MacroStat">
          <View style={styles.grid}>
            <MacroStat value="112 g" label="Protein" progress={0.74} />
            <MacroStat value="180 g" label="Carbs" progress={0.6} macro="carbs" />
            <MacroStat value="52 g" label="Fat" progress={0.45} macro="fat" />
          </View>
        </Section>

        <Section title="IngredientRow and ShoppingRow">
          <IngredientRow name="Salmon fillet" amount="2 lb" />
          <IngredientRow
            name="Salmon fillet"
            amount="2 lb"
            checked={checked}
            onPress={() => setChecked(!checked)}
          />
          <ShoppingRow name="Ingredient" amount="1" />
          <ShoppingRow
            name="Ingredient"
            amount="1"
            checked={checked}
            onPress={() => setChecked(!checked)}
          />
        </Section>

        <Section title="OptionRow and ToggleRow">
          <OptionRow title="Option" detail="Detail" />
          <OptionRow
            title="Option"
            detail="Detail"
            selected={option}
            onPress={() => setOption(!option)}
          />
          <ToggleRow title="Setting" detail="Detail" on={setting} onChange={setSetting} />
          <ToggleRow title="Setting" detail="Detail" on={!setting} onChange={(on) => setSetting(!on)} />
        </Section>

        <Section title="TextField">
          <TextField label="Label" help="Help text" value={text} onChangeText={setText} />
          <TextField label="Label" error="Help text" value={text} onChangeText={setText} />
          <TextField label="Search" searchIcon placeholder="Search recipes" />
        </Section>

        <Section title="Banner and ListRow">
          <Banner title="Heads up" body="Body" />
          <ListRow title="Title" detail="Detail" action="Edit" />
          <ListRow title="Title" detail="Detail" photo={salmon} />
        </Section>

        <Section title="Progress">
          <ProgressBar step={2} total={5} />
          <BasketProgress inBasket={8} total={34} />
          <View style={styles.onboarding}>
            <OnboardingHeader step={step} onBack={() => setStep(step > 1 ? step - 1 : 8)} />
          </View>
        </Section>

        <Section title="Tabs">
          <Tabs options={recipeTabs} value={recipeTab} onChange={setRecipeTab} />
        </Section>
      </ScrollView>
      <TabBar active={tab} onChange={setTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    gap: 32,
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  section: {
    gap: 12,
  },
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  cell: {
    flex: 1,
  },
  color: {
    width: 96,
    gap: 4,
  },
  swatch: {
    height: 40,
    borderWidth: 1,
    borderRadius: 8,
  },
  onboarding: {
    paddingVertical: 14,
  },
});
