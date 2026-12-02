import { router } from 'expo-router';
import { Button, YStack } from 'tamagui';
import { useMyVehicles } from '@/features/hooks';
import { formatKg, formatM3 } from '@/lib/format';
import { vehicleTypeLabel } from '@/lib/labels';
import { InfoCard, QueryState, Screen } from '@/ui';

/** Araçlarım */
export default function Vehicles() {
  const vehicles = useMyVehicles();
  return (
    <Screen>
      <Button theme="blue" onPress={() => router.push('/vehicles/new')}>
        Araç ekle
      </Button>
      <QueryState query={vehicles} empty="Henüz araç eklemedin.">
        {(list) => (
          <YStack gap="2">
            {list.map((v) => (
              <InfoCard
                key={v.id}
                title={v.plateNumber}
                subtitle={`${vehicleTypeLabel[v.vehicleType]} · ${formatKg(v.capacityKg)} · ${formatM3(v.capacityVolumeM3)}`}
                badge={v.active ? 'Aktif' : 'Pasif'}
                onPress={() => router.push({ pathname: '/vehicles/[id]', params: { id: v.id } })}
              />
            ))}
          </YStack>
        )}
      </QueryState>
    </Screen>
  );
}
