import { router, useLocalSearchParams } from 'expo-router';
import { Button, H4, Paragraph, YStack } from 'tamagui';
import { useCancelLoad, useLoad, useLoadMatches, useLoadOffers } from '@/features/hooks';
import { formatDateTime, formatKg, formatM3, formatPrice } from '@/lib/format';
import { loadStatusLabel, offerStatusLabel } from '@/lib/labels';
import { useSession } from '@/stores/session';
import { InfoCard, QueryState, Screen } from '@/ui';

/** Yük detayı: müşteri için uygun sürücüler + gelen teklifler; sürücü için teklif ver */
export default function LoadDetail() {
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const userId = useSession((s) => s.user?.userId);
  const load = useLoad(id);
  const isOwner = load.data?.customerId === userId;

  return (
    <Screen>
      <QueryState query={load}>
        {(l) => (
          <YStack gap="1">
            <H4>
              {l.pickupCity} → {l.deliveryCity}
            </H4>
            <Paragraph>Durum: {loadStatusLabel[l.status]}</Paragraph>
            <Paragraph>
              {formatKg(l.weightKg)} · {formatM3(l.volumeM3)}
            </Paragraph>
            <Paragraph>Yükleme: {formatDateTime(l.pickupTime)}</Paragraph>
            {l.deliveryDeadline ? <Paragraph>Son teslim: {formatDateTime(l.deliveryDeadline)}</Paragraph> : null}
            {l.description ? <Paragraph color="color11">{l.description}</Paragraph> : null}
          </YStack>
        )}
      </QueryState>
      {load.data ? isOwner ? <OwnerSections loadId={id} status={load.data.status} /> : <DriverActions loadId={id} /> : null}
    </Screen>
  );
}

function OwnerSections({ loadId, status }: { loadId: number; status: string }) {
  const matches = useLoadMatches(loadId);
  const offers = useLoadOffers(loadId);
  const cancel = useCancelLoad();
  return (
    <>
      <H4 mt="3">Gelen teklifler</H4>
      <QueryState query={offers} empty="Henüz teklif yok.">
        {(list) => (
          <YStack gap="2">
            {list.map((o) => (
              <InfoCard
                key={o.id}
                title={`${o.driverName ?? 'Sürücü'} · ${formatPrice(o.price)}`}
                subtitle={o.message ?? undefined}
                badge={offerStatusLabel[o.status]}
                onPress={() => router.push({ pathname: '/offers/[id]', params: { id: o.id, role: 'customer' } })}
              />
            ))}
          </YStack>
        )}
      </QueryState>

      <H4 mt="3">Uygun sürücüler</H4>
      <QueryState query={matches} empty="Henüz uygun güzergâh bulunamadı.">
        {(list) => (
          <YStack gap="2">
            {list.map((m) => (
              <InfoCard
                key={m.id}
                title={`${m.driverName ?? 'Sürücü'} · ${m.originCity} → ${m.destinationCity}`}
                subtitle={`Uyum %${Math.round(m.matchScore)} · sapma ${m.deviationKm?.toFixed(0) ?? '-'} km`}
                onPress={() =>
                  router.push({
                    pathname: '/offers/new',
                    params: { loadId: loadId, routePlanId: m.routePlanId, direction: 'CUSTOMER_TO_DRIVER' },
                  })
                }
              />
            ))}
          </YStack>
        )}
      </QueryState>

      {status === 'OPEN' ? (
        <Button theme="red" mt="4" onPress={() => cancel.mutate(loadId, { onSuccess: () => router.back() })}>
          Yükü iptal et
        </Button>
      ) : null}
      {status === 'IN_TRANSIT' ? (
        <Button theme="blue" onPress={() => router.push({ pathname: '/track/[loadId]', params: { loadId } })}>
          Canlı takip
        </Button>
      ) : null}
    </>
  );
}

function DriverActions({ loadId }: { loadId: number }) {
  return (
    <Button
      theme="blue"
      mt="4"
      onPress={() => router.push({ pathname: '/offers/new', params: { loadId, direction: 'DRIVER_TO_CUSTOMER' } })}
    >
      Teklif ver
    </Button>
  );
}
