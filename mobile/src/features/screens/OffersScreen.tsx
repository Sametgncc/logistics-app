import { router } from 'expo-router';
import { YStack } from 'tamagui';
import { useMyOffers } from '@/features/hooks';
import { formatPrice } from '@/lib/format';
import { offerStatusLabel } from '@/lib/labels';
import { InfoCard, QueryState, Screen } from '@/ui';

/** Tekliflerim (müşteri ve sürücü için ayrı uçlar) */
export function OffersScreen({ role }: { role: 'customer' | 'driver' }) {
  const offers = useMyOffers(role);
  return (
    <Screen>
      <QueryState query={offers} empty="Henüz teklif yok.">
        {(list) => (
          <YStack gap="2">
            {list.map((o) => (
              <InfoCard
                key={o.id}
                title={`${o.pickupCity} → ${o.deliveryCity}`}
                subtitle={`${formatPrice(o.price)} · ${role === 'customer' ? o.driverName ?? '' : o.customerName ?? ''}`}
                badge={offerStatusLabel[o.status]}
                onPress={() => router.push({ pathname: '/offers/[id]', params: { id: o.id, role } })}
              />
            ))}
          </YStack>
        )}
      </QueryState>
    </Screen>
  );
}
