import type { ReactNode } from 'react';
import { Card, Paragraph, SizableText, XStack, YStack } from 'tamagui';

interface Props {
  title: string;
  subtitle?: string;
  badge?: string;
  onPress?: () => void;
  children?: ReactNode;
}

/** Liste elemanı kartı: yük, güzergâh, teklif, araç vb. */
export function InfoCard({ title, subtitle, badge, onPress, children }: Props) {
  return (
    <Card borderWidth={1} borderColor="borderColor" p="3" onPress={onPress}>
      <XStack justify="space-between" items="center" gap="2">
        <YStack flex={1}>
          <SizableText size="5" fontWeight="600">
            {title}
          </SizableText>
          {subtitle ? <Paragraph color="color10">{subtitle}</Paragraph> : null}
        </YStack>
        {badge ? (
          <SizableText size="2" px="2" py="1" bg="color4" rounded="4">
            {badge}
          </SizableText>
        ) : null}
      </XStack>
      {children ? <YStack mt="2">{children}</YStack> : null}
    </Card>
  );
}
