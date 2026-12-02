import { router } from 'expo-router';
import { YStack } from 'tamagui';
import { useOpenLoads } from '@/features/hooks';
import { formatDateTime, formatKg, formatM3 } from '@/lib/format';
import { InfoCard, Placeholder, QueryState, Screen } from '@/ui';

/** Yük borsası: açık yükler (harita görünümü sonra eklenecek) */
export default function LoadBoard() {
  const loads = useOpenLoads();
  return (
    <Screen>
      <Placeholder
        title="Harita görünümü"
        note="react-native-maps ile yük pinleri ve 'yoluma uygun yükler' filtresi buraya gelecek."
      />
      <QueryState query={loads} empty="Şu an açık yük yok.">
        {(list) => (
          <YStack gap="2">
            {list.map((l) => (
              <InfoCard
                key={l.id}
                title={`${l.pickupCity} → ${l.deliveryCity}`}
                subtitle={`${formatKg(l.weightKg)} · ${formatM3(l.volumeM3)} · ${formatDateTime(l.pickupTime)}`}
                onPress={() => router.push({ pathname: '/loads/[id]', params: { id: l.id } })}
              />
            ))}
          </YStack>
        )}
      </QueryState>
    </Screen>
  );
}
