import { router } from 'expo-router';
import { Button, YStack } from 'tamagui';
import { useMyRoutePlans } from '@/features/hooks';
import { formatDateTime, formatKg } from '@/lib/format';
import { routePlanStatusLabel } from '@/lib/labels';
import { InfoCard, QueryState, Screen } from '@/ui';

/** Güzergâhlarım */
export default function MyRoutes() {
  const routes = useMyRoutePlans();
  return (
    <Screen>
      <Button theme="blue" onPress={() => router.push('/route-plans/new')}>
        Yeni güzergâh
      </Button>
      <QueryState query={routes} empty="Henüz güzergâh oluşturmadın.">
        {(list) => (
          <YStack gap="2">
            {list.map((r) => (
              <InfoCard
                key={r.id}
                title={`${r.originCity} → ${r.destinationCity}`}
                subtitle={`${formatDateTime(r.departureTime)} · boş ${formatKg(r.availableCapacityKg)}`}
                badge={routePlanStatusLabel[r.status]}
                onPress={() => router.push({ pathname: '/route-plans/[id]', params: { id: r.id } })}
              />
            ))}
          </YStack>
        )}
      </QueryState>
    </Screen>
  );
}
