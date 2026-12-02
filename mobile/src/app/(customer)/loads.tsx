import { router } from 'expo-router';
import { useState } from 'react';
import { Button, XStack, YStack } from 'tamagui';
import type { LoadStatus } from '@/api/types';
import { useMyLoads } from '@/features/hooks';
import { formatDateTime, formatKg } from '@/lib/format';
import { loadStatusLabel } from '@/lib/labels';
import { InfoCard, QueryState, Screen } from '@/ui';

const FILTERS: { key: 'ALL' | LoadStatus; label: string }[] = [
  { key: 'ALL', label: 'Tümü' },
  { key: 'OPEN', label: 'Açık' },
  { key: 'MATCHED', label: 'Eşleşti' },
  { key: 'IN_TRANSIT', label: 'Yolda' },
  { key: 'DELIVERED', label: 'Teslim' },
];

/** Yüklerim (durum filtreli) */
export default function MyLoads() {
  const loads = useMyLoads();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['key']>('ALL');

  return (
    <Screen>
      <XStack gap="2" flexWrap="wrap">
        {FILTERS.map((f) => (
          <Button key={f.key} size="sm" theme={filter === f.key ? 'blue' : undefined} onPress={() => setFilter(f.key)}>
            {f.label}
          </Button>
        ))}
      </XStack>
      <QueryState query={loads} empty="Henüz yük oluşturmadın.">
        {(list) => (
          <YStack gap="2">
            {list
              .filter((l) => filter === 'ALL' || l.status === filter)
              .map((l) => (
                <InfoCard
                  key={l.id}
                  title={`${l.pickupCity} → ${l.deliveryCity}`}
                  subtitle={`${formatKg(l.weightKg)} · ${formatDateTime(l.pickupTime)}`}
                  badge={loadStatusLabel[l.status]}
                  onPress={() => router.push({ pathname: '/loads/[id]', params: { id: l.id } })}
                />
              ))}
          </YStack>
        )}
      </QueryState>
      <Button theme="blue" onPress={() => router.push('/loads/new')}>
        Yeni yük
      </Button>
    </Screen>
  );
}
