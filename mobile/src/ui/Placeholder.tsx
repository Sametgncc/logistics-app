import { H4, Paragraph, YStack } from 'tamagui';

/** Henüz yazılmamış ekranlar için yer tutucu; hangi uçları kullanacağını gösterir. */
export function Placeholder({ title, endpoints, note }: { title: string; endpoints?: string[]; note?: string }) {
  return (
    <YStack gap="2" p="4" bg="color2" rounded="4" borderWidth={1} borderColor="borderColor">
      <H4>{title}</H4>
      {note ? <Paragraph color="color11">{note}</Paragraph> : null}
      {endpoints?.length ? (
        <Paragraph color="color10" fontSize="2">
          Uçlar: {endpoints.join(', ')}
        </Paragraph>
      ) : null}
    </YStack>
  );
}
