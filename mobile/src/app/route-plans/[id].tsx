import { router, useLocalSearchParams } from 'expo-router';
import { Button, H4, Paragraph, YStack } from 'tamagui';
import { useCancelRoutePlan, useRoutePlan, useRoutePlanMatches, useRoutePlanOffers } from '@/features/hooks';
import { formatDateTime, formatKg, formatM3, formatPrice } from '@/lib/format';
import { offerStatusLabel, routePlanStatusLabel } from '@/lib/labels';
import { useSession } from '@/stores/session';
import { InfoCard, QueryState, Screen } from '@/ui';

/** Güzergâh detayı: sürücü için uygun yükler + teklifler */
export default function RoutePlanDetail() {
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const userId = useSession((s) => s.user?.userId);
  const plan = useRoutePlan(id);
  const isOwner = plan.data?.driverId === userId;

  return (
    <Screen>
      <QueryState query={plan}>
        {(r) => (
          <YStack gap="1">
            <H4>
              {r.originCity} → {r.destinationCity}
            </H4>
            <Paragraph>Durum: {routePlanStatusLabel[r.status]}</Paragraph>
            <Paragraph>
              {r.driverFullName} · {r.plateNumber}
            </Paragraph>
            <Paragraph>Kalkış: {formatDateTime(r.departureTime)}</Paragraph>
            <Paragraph>
              Boş: {formatKg(r.availableCapacityKg)} · {formatM3(r.availableCapacityVolumeM3)}
            </Paragraph>
            {r.notes ? <Paragraph color="color11">{r.notes}</Paragraph> : null}
          </YStack>
        )}
      </QueryState>
      {plan.data && isOwner ? <OwnerSections routePlanId={id} status={plan.data.status} /> : null}
    </Screen>
  );
}

function OwnerSections({ routePlanId, status }: { routePlanId: number; status: string }) {
  const matches = useRoutePlanMatches(routePlanId);
  const offers = useRoutePlanOffers(routePlanId);
  const cancel = useCancelRoutePlan();
  return (
    <>
      <H4 mt="3">Yoluna uygun yükler</H4>
      <QueryState query={matches} empty="Henüz uygun yük bulunamadı.">
        {(list) => (
          <YStack gap="2">
            {list.map((m) => (
              <InfoCard
                key={m.id}
                title={`${m.pickupCity} → ${m.deliveryCity}`}
                subtitle={`${formatKg(m.weightKg)} · uyum %${Math.round(m.matchScore)} · +${
                  m.deviationKm?.toFixed(0) ?? '-'
                } km sapma`}
                onPress={() =>
                  router.push({
                    pathname: '/offers/new',
                    params: { loadId: m.loadId, routePlanId, direction: 'DRIVER_TO_CUSTOMER' },
                  })
                }
              />
            ))}
          </YStack>
        )}
      </QueryState>

      <H4 mt="3">Teklifler</H4>
      <QueryState query={offers} empty="Henüz teklif yok.">
        {(list) => (
          <YStack gap="2">
            {list.map((o) => (
              <InfoCard
                key={o.id}
                title={`${o.pickupCity} → ${o.deliveryCity} · ${formatPrice(o.price)}`}
                badge={offerStatusLabel[o.status]}
                onPress={() => router.push({ pathname: '/offers/[id]', params: { id: o.id, role: 'driver' } })}
              />
            ))}
          </YStack>
        )}
      </QueryState>

      {status === 'OPEN' ? (
        <Button theme="red" mt="4" onPress={() => cancel.mutate(routePlanId, { onSuccess: () => router.back() })}>
          Güzergâhı iptal et
        </Button>
      ) : null}
    </>
  );
}
