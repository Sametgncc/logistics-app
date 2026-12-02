import { router } from 'expo-router';
import { YStack } from 'tamagui';
import type { NotificationResponse } from '@/api/types';
import { useMarkNotificationRead, useNotifications } from '@/features/hooks';
import { formatDateTime } from '@/lib/format';
import { InfoCard, QueryState, Screen } from '@/ui';

/** Bildirime tıklanınca ilgili ekrana git */
function open(n: NotificationResponse) {
  if (!n.referenceId) return;
  if (n.type.startsWith('TRANSPORT_OFFER')) router.push('/(customer)/offers');
  else if (n.type === 'LOAD_MATCH_CREATED') router.push({ pathname: '/loads/[id]', params: { id: n.referenceId } });
  else if (n.type.startsWith('DRIVER_DOCUMENT')) router.push('/driver/become');
}

/** Bildirimler. TODO: expo-notifications ile push (backend'e cihaz token ucu gerekli) */
export default function Notifications() {
  const list = useNotifications();
  const markRead = useMarkNotificationRead();
  return (
    <Screen>
      <QueryState query={list} empty="Bildirimin yok.">
        {(items) => (
          <YStack gap="2">
            {items.map((n) => (
              <InfoCard
                key={n.id}
                title={n.title}
                subtitle={`${n.message} · ${formatDateTime(n.createdAt)}`}
                badge={n.read ? undefined : 'Yeni'}
                onPress={() => {
                  if (!n.read) markRead.mutate(n.id);
                  open(n);
                }}
              />
            ))}
          </YStack>
        )}
      </QueryState>
    </Screen>
  );
}
