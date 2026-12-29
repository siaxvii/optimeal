import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { OnboardingScreen } from '@/components/onboarding-screen';
import { Banner } from '@/components/ui/banner';
import { OptionRow } from '@/components/ui/option-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';

export default function AccountScreen() {
  // TODO: Sign in with Apple or Google first. For now both continue as a guest.
  const handleContinue = () => router.push('/onboarding/household');

  return (
    <OnboardingScreen
      title="Save your plan"
      description="So your week and recipes are there on any device. Skip it if you’d rather."
      footer={
        <>
          <PrimaryButton
            label="Continue with email"
            onPress={() => router.push('/onboarding/sign-up')}
          />
          <TextButton label="Continue as guest" onPress={handleContinue} />
        </>
      }>
      <View style={styles.options}>
        <OptionRow
          role="button"
          title="Continue with Apple"
          detail="Uses your Apple ID"
          onPress={handleContinue}
        />
        <OptionRow
          role="button"
          title="Continue with Google"
          detail="Uses your Google account"
          onPress={handleContinue}
        />
      </View>
      <Banner
        title="Your food needs stay private"
        body="We use them to filter your recipes. Change or delete them anytime in Profile."
      />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  options: {
    gap: 8,
  },
});
