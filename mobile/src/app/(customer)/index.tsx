import { router } from 'expo-router';
import { Button, H4, XStack, YStack } from 'tamagui';
import { useRecentOperations } from '@/features/hooks';
import { formatPrice } from '@/lib/format';
import { offerStatusLabel } from '@/lib/labels';
import { InfoCard, QueryState, Screen } from '@/ui';

/** Müşteri ana sayfa: hızlı aksiyonlar + son işlemler */
export default function CustomerHome() {
  const recent = useRecentOperations('customer');
  return (
    <Screen>
      <XStack gap="2">
        <Button flex={1} theme="blue" onPress={() => router.push('/loads/new')}>
          Yük oluştur
        </Button>
        <Button flex={1} onPress={() => router.push('/route-plans/explore')}>
          Güzergâh keşfet
        </Button>
      </XStack>
      <H4 mt="2">Son işlemler</H4>
      <QueryState query={recent} empty="Henüz bir taşıma işlemin yok.">
        {(list) => (
          <YStack gap="2">
            {list.map((o) => (
              <InfoCard
                key={o.id}
                title={`${o.pickupCity} → ${o.deliveryCity}`}
                subtitle={`${o.driverName ?? 'Sürücü'} · ${formatPrice(o.price)}`}
                badge={offerStatusLabel[o.status]}
                onPress={() =>
                  router.push({ pathname: '/offers/[id]', params: { id: o.id, role: 'customer' } })
                }
              />
            ))}
          </YStack>
        )}
      </QueryState>
    </Screen>
  );
}
