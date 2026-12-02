import { router } from 'expo-router';
import { Button, YStack } from 'tamagui';
import { useMyOffers } from '@/features/hooks';
import { formatPrice } from '@/lib/format';
import { offerStatusLabel } from '@/lib/labels';
import { InfoCard, Placeholder, QueryState, Screen } from '@/ui';

/** Aktif iş: kabul edilmiş / yoldaki taşımalar. Yola çık / teslim et teklif detayından yapılır. */
export default function ActiveJob() {
  const offers = useMyOffers('driver');
  const active = {
    ...offers,
    data: offers.data?.filter((o) => o.status === 'ACCEPTED' || o.status === 'IN_TRANSIT'),
  };
  return (
    <Screen>
      <QueryState query={active} empty="Şu an aktif bir taşıman yok.">
        {(list) => (
          <YStack gap="2">
            {list.map((o) => (
              <InfoCard
                key={o.id}
                title={`${o.pickupCity} → ${o.deliveryCity}`}
                subtitle={`${o.customerName ?? 'Müşteri'} · ${formatPrice(o.price)}`}
                badge={offerStatusLabel[o.status]}
                onPress={() => router.push({ pathname: '/offers/[id]', params: { id: o.id, role: 'driver' } })}
              />
            ))}
          </YStack>
        )}
      </QueryState>
      <Placeholder
        title="Konum paylaşımı"
        note="Canlı takip backend'e merge edilince expo-location + expo-task-manager ile yoldayken arka planda konum gönderilecek."
      />
      <Button onPress={() => router.push('/(driver)/offers')}>Tüm tekliflerim</Button>
    </Screen>
  );
}
