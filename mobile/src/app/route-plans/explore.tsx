import { router } from 'expo-router';
import { YStack } from 'tamagui';
import { useOpenRoutePlans } from '@/features/hooks';
import { formatDateTime, formatKg } from '@/lib/format';
import { InfoCard, QueryState, Screen } from '@/ui';

/** Müşteri: açık güzergâhları keşfet */
export default function ExploreRoutes() {
  const routes = useOpenRoutePlans();
  return (
    <Screen>
      <QueryState query={routes} empty="Şu an açık güzergâh yok.">
        {(list) => (
          <YStack gap="2">
            {list.map((r) => (
              <InfoCard
                key={r.id}
                title={`${r.originCity} → ${r.destinationCity}`}
                subtitle={`${r.driverFullName ?? 'Sürücü'} · ${formatDateTime(r.departureTime)} · boş ${formatKg(
                  r.availableCapacityKg,
                )}`}
                onPress={() => router.push({ pathname: '/route-plans/[id]', params: { id: r.id } })}
              />
            ))}
          </YStack>
        )}
      </QueryState>
    </Screen>
  );
}
