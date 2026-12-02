import type { ReactNode } from 'react';
import { ScrollView, YStack, type YStackProps } from 'tamagui';

/** Standart sayfa kabı: kaydırılabilir, kenar boşluklu. */
export function Screen({
  children,
  scroll = true,
  ...rest
}: { children: ReactNode; scroll?: boolean } & YStackProps) {
  const body = (
    <YStack flex={1} gap="3" p="4" {...rest}>
      {children}
    </YStack>
  );
  return (
    <YStack flex={1} bg="background">
      {scroll ? (
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          {body}
        </ScrollView>
      ) : (
        body
      )}
    </YStack>
  );
}
