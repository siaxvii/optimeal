import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ChipGroup } from '@/components/chip-group';
import { PersonSheet } from '@/components/person-sheet';
import { Sheet } from '@/components/sheet';
import { ThemedText } from '@/components/themed-text';
import { TitledScreen } from '@/components/titled-screen';
import { ListRow } from '@/components/ui/list-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { ToggleRow } from '@/components/ui/toggle-row';
import { useHousehold } from '@/hooks/use-household';
import { useOnboarding } from '@/hooks/use-onboarding';
import { joinPeople } from '@/lib/everyone';
import { describeNeeds, setOwnMeal, sharableMeals } from '@/lib/household';
import { leaveHousehold } from '@/lib/household-sync';
import { showNotice } from '@/lib/notice';
import { finishAnswers, type OnboardingAnswers } from '@/lib/onboarding-answers';

const situations: Record<string, OnboardingAnswers['household']> = {
  'Just me': 'solo',
  Partner: 'partner',
  Family: 'family',
  Roommates: 'varies',
};
const situationNames = Object.keys(situations);

export default function HouseholdScreen() {
  const { answers, update } = useOnboarding();
  const { people, ownMeals, shared, canEdit } = useHousehold();
  /** Whose food needs are open. "me" is you, and "new" adds someone. */
  const [editing, setEditing] = useState<string>();
  const [isLeaving, setIsLeaving] = useState(false);
  const isOwner = shared === null || shared.role === 'owner';
  const isAlone = answers.household === 'solo' && people.length === 0;

  const checkCanEdit = () => {
    if (!canEdit) showNotice('You can view this plan, but not change it.');
    return canEdit;
  };

  const handleSituation = (name: string) => {
    if (!checkCanEdit()) return;
    if (name === 'Just me' && people.length > 0) {
      // Their allergies would stop counting without anyone noticing.
      showNotice(`Remove ${joinPeople(people.map((person) => person.name))} first.`);
      return;
    }
    update({ household: situations[name] });
    void finishAnswers();
  };

  const handleServings = (familyServings: string) => {
    if (!checkCanEdit()) return;
    update({ familyServings });
    void finishAnswers();
  };

  const handleLeave = async () => {
    setIsLeaving(false);
    const error = await leaveHousehold();
    showNotice(error ?? 'You’re planning on your own again. Your week is still here.');
  };

  return (
    <>
      <TitledScreen
        back="/week"
        gap={10}
        title="Your household"
        subtitle="Allergies apply to every shared meal."
        subtitleType="bodyM"
        footer={
          canEdit ? (
            <>
              {isOwner && (
                <PrimaryButton
                  label="Invite to plan"
                  onPress={() => router.push('/household/invite')}
                />
              )}
              <TextButton
                label="Add someone without an account"
                onPress={() => setEditing('new')}
              />
            </>
          ) : undefined
        }>
        <ListRow
          title="You"
          detail={describeNeeds(answers)}
          action="Edit"
          onPress={() => setEditing('me')}
        />
        {people.map((person) => (
          <ListRow
            key={person.id}
            title={
              answers.household === 'partner' && people.length === 1
                ? `${person.name}, partner`
                : person.name
            }
            detail={describeNeeds(person)}
            action={shared?.members.includes(person.id) || !canEdit ? 'View' : 'Edit'}
            onPress={() => setEditing(person.id)}
          />
        ))}

        <View style={styles.section}>
          <ChipGroup
            title="Living situation"
            titleColor="textHeading"
            rowGap={4}
            options={situationNames}
            selected={situationNames.find((name) => situations[name] === answers.household) ?? ''}
            onPress={handleSituation}
          />
        </View>
        {answers.household === 'family' && (
          <View style={styles.section}>
            <ChipGroup
              title="How many servings?"
              titleColor="textHeading"
              rowGap={4}
              options={['3', '4', '5', '6']}
              selected={answers.familyServings}
              onPress={handleServings}
            />
          </View>
        )}

        {!isAlone && (
          <View style={styles.section}>
            <ThemedText type="titleM" themeColor="textHeading" accessibilityRole="header">
              Shared meals
            </ThemedText>
            {sharableMeals.map((meal) => {
              const isOn = !ownMeals.includes(meal);
              return (
                <ToggleRow
                  key={meal}
                  title={meal}
                  detail={isOn ? 'Cook one meal together' : 'Everyone picks their own'}
                  on={isOn}
                  onChange={(on) => checkCanEdit() && setOwnMeal(meal, !on)}
                />
              );
            })}
          </View>
        )}

        <View style={styles.section}>
          {shared ? (
            <>
              <ListRow
                title="Our week"
                detail="Changes from everyone on the plan"
                action="Open"
                onPress={() => router.navigate('/our-week')}
              />
              <TextButton
                label={isOwner ? 'Stop sharing' : 'Leave this plan'}
                onPress={() => setIsLeaving(true)}
              />
            </>
          ) : (
            <ListRow
              title="Got an invite?"
              detail="Join someone else’s plan with a code"
              action="Join"
              onPress={() => router.push('/household/join')}
            />
          )}
        </View>
      </TitledScreen>
      {editing !== undefined && <PersonSheet id={editing} onClose={() => setEditing(undefined)} />}
      <Sheet
        visible={isLeaving}
        title={isOwner ? 'Stop sharing your plan?' : 'Leave this plan?'}
        onClose={() => setIsLeaving(false)}
        footer={
          <>
            <PrimaryButton
              label={isOwner ? 'Stop sharing' : 'Leave plan'}
              onPress={() => void handleLeave()}
            />
            <TextButton label="Keep sharing" onPress={() => setIsLeaving(false)} />
          </>
        }>
        <ThemedText type="bodyL" themeColor="textMuted">
          Everyone keeps the week as it is now, but changes no longer show up for each other. The
          people in your household stay, so we keep planning around their allergies.
        </ThemedText>
      </Sheet>
    </>
  );
}

const styles = StyleSheet.create({
  // Sets each section apart, on top of the usual gap between rows.
  section: {
    marginTop: 22,
    gap: 10,
  },
});
