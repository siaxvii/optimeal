import { Redirect, router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Banner } from '@/components/ui/banner';
import { ListRow } from '@/components/ui/list-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { useEditing } from '@/hooks/use-editing';

export default function ImportIncompleteScreen() {
  const editing = useEditing();
  if (!editing) return null;

  const { source } = editing;
  if (!source) return <Redirect href="/add" />;

  return (
    <Screen
      contentStyle={{ gap: 10 }}
      footer={
        <>
          <PrimaryButton label="Paste the text" onPress={() => router.push('/add/text')} />
          <TextButton label="Type it in instead" onPress={() => router.push('/add/basics')} />
        </>
      }>
      <ThemedText type="displayL" themeColor="textHeading" accessibilityRole="header">
        Almost there
      </ThemedText>
      <ThemedText type="bodyM" themeColor="textMuted">
        {editing.name
          ? 'We found a title, but couldn’t read any ingredients or steps from that link.'
          : 'We couldn’t read anything from that link.'}
      </ThemedText>
      <ListRow
        title="Link saved"
        detail={source.url.replace(/^https:\/\/(www\.)?/, '')}
        action="Open"
        onPress={() => WebBrowser.openBrowserAsync(source.url)}
      />
      <Banner
        title="Video recipes"
        body="Copy the caption or description and paste it here. We’ll sort it into ingredients and steps."
      />
    </Screen>
  );
}
