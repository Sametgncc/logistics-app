import { useLocalSearchParams } from 'expo-router';
import { H4, Paragraph, YStack } from 'tamagui';
import { useVehicle } from '@/features/hooks';
import { formatKg, formatM3 } from '@/lib/format';
import { vehicleTypeLabel } from '@/lib/labels';
import { Placeholder, QueryState, Screen } from '@/ui';

/** Araç detayı. TODO: düzenleme formu (PUT /vehicles/{id}) ve aktif/pasif anahtarı */
export default function VehicleDetail() {
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const vehicle = useVehicle(id);
  return (
    <Screen>
      <QueryState query={vehicle}>
        {(v) => (
          <YStack gap="1">
            <H4>{v.plateNumber}</H4>
            <Paragraph>{vehicleTypeLabel[v.vehicleType]}</Paragraph>
            <Paragraph>
              {formatKg(v.capacityKg)} · {formatM3(v.capacityVolumeM3)}
            </Paragraph>
            <Paragraph>{v.active ? 'Aktif' : 'Pasif'}</Paragraph>
          </YStack>
        )}
      </QueryState>
      <Placeholder
        title="Düzenle"
        endpoints={['PUT /vehicles/{id}', 'PATCH /vehicles/{id}/activate', 'PATCH /vehicles/{id}/deactivate']}
      />
    </Screen>
  );
}
