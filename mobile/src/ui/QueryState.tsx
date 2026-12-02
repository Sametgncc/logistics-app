import type { ReactNode } from 'react';
import { Button, Paragraph, Spinner, YStack } from 'tamagui';
import { errorMessage } from '@/api/client';

interface Props<D> {
  query: { data?: D; isLoading: boolean; error: unknown; refetch: () => unknown };
  empty?: string;
  children: (data: D) => ReactNode;
}

/** Yükleniyor / hata / boş durumlarını tek yerde ele alır. */
export function QueryState<D>({ query, empty = 'Henüz kayıt yok.', children }: Props<D>) {
  if (query.isLoading) {
    return (
      <YStack p="6" items="center">
        <Spinner size="large" />
      </YStack>
    );
  }
  if (query.error) {
    return (
      <YStack p="4" gap="2" items="center">
        <Paragraph color="red10" text="center">
          {errorMessage(query.error)}
        </Paragraph>
        <Button size="sm" onPress={() => query.refetch()}>
          Tekrar dene
        </Button>
      </YStack>
    );
  }
  const data = query.data;
  if (data == null || (Array.isArray(data) && data.length === 0)) {
    return (
      <Paragraph p="4" color="color10" text="center">
        {empty}
      </Paragraph>
    );
  }
  return <>{children(data)}</>;
}
