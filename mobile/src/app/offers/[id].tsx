import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Button, H4, Input, Paragraph, XStack, YStack } from 'tamagui';
import { errorMessage } from '@/api/client';
import {
  useAcceptOffer,
  useCancelOffer,
  useCompleteDelivery,
  useCounterOffer,
  useOffer,
  useRejectOffer,
  useStartTransit,
} from '@/features/hooks';
import { formatDateTime, formatPrice, toNumber } from '@/lib/format';
import { offerStatusLabel } from '@/lib/labels';
import { useSession } from '@/stores/session';
import { QueryState, Screen } from '@/ui';

/** Teklif detayı / pazarlık: kabul, red, karşı teklif, ödeme, yola çık, teslim et */
export default function OfferDetail() {
  const params = useLocalSearchParams<{ id: string; role?: 'customer' | 'driver' }>();
  const id = Number(params.id);
  const role = params.role ?? 'customer';
  const userId = useSession((s) => s.user?.userId);
  const offer = useOffer(id, role);

  const accept = useAcceptOffer();
  const reject = useRejectOffer();
  const cancel = useCancelOffer();
  const counter = useCounterOffer();
  const start = useStartTransit();
  const complete = useCompleteDelivery();
  const [counterPrice, setCounterPrice] = useState('');

  const busy = [accept, reject, cancel, counter, start, complete].some((m) => m.isPending);
  const error = [accept, reject, cancel, counter, start, complete].find((m) => m.error)?.error;

  return (
    <Screen>
      <QueryState query={offer} empty="Teklif bulunamadı.">
        {(o) => {
          const negotiating = o.status === 'PENDING' || o.status === 'COUNTERED';
          const mine = o.offeredById === userId;
          const otherUserId = role === 'customer' ? o.driverId : o.customerId;
          const paid = o.paymentStatus === 'PAID';
          return (
            <YStack gap="3">
              <YStack gap="1">
                <H4>
                  {o.pickupCity} → {o.deliveryCity}
                </H4>
                <Paragraph size="6" fontWeight="700">
                  {formatPrice(o.price)}
                </Paragraph>
                <Paragraph>Durum: {offerStatusLabel[o.status]}</Paragraph>
                <Paragraph>Ödeme: {o.paymentStatus ?? '-'}</Paragraph>
                <Paragraph>Sürücü: {o.driverName ?? '-'}</Paragraph>
                <Paragraph>Müşteri: {o.customerName ?? '-'}</Paragraph>
                <Paragraph color="color10">{formatDateTime(o.createdAt)}</Paragraph>
                {o.message ? <Paragraph color="color11">“{o.message}”</Paragraph> : null}
              </YStack>

              {negotiating && !mine ? (
                <YStack gap="2">
                  <XStack gap="2">
                    <Button flex={1} theme="green" disabled={busy} onPress={() => accept.mutate(o.id)}>
                      Kabul et
                    </Button>
                    <Button flex={1} theme="red" disabled={busy} onPress={() => reject.mutate(o.id)}>
                      Reddet
                    </Button>
                  </XStack>
                  <XStack gap="2" items="center">
                    <Input
                      flex={1}
                      placeholder="Karşı teklif (₺)"
                      keyboardType="decimal-pad"
                      value={counterPrice}
                      onChangeText={setCounterPrice}
                    />
                    <Button
                      disabled={busy || !(toNumber(counterPrice) > 0)}
                      onPress={() =>
                        counter.mutate(
                          { offerId: o.id, price: toNumber(counterPrice) },
                          { onSuccess: (n) => router.replace({ pathname: '/offers/[id]', params: { id: n.id, role } }) },
                        )
                      }
                    >
                      Gönder
                    </Button>
                  </XStack>
                </YStack>
              ) : null}

              {negotiating && mine ? (
                <Button theme="red" disabled={busy} onPress={() => cancel.mutate(o.id)}>
                  Teklifi geri çek
                </Button>
              ) : null}

              {role === 'customer' && o.status === 'ACCEPTED' && !paid ? (
                <Button theme="blue" onPress={() => router.push({ pathname: '/payment/[offerId]', params: { offerId: o.id } })}>
                  Ödeme yap
                </Button>
              ) : null}

              {role === 'driver' && o.status === 'ACCEPTED' ? (
                <Button theme="blue" disabled={busy || !paid} onPress={() => start.mutate(o.id)}>
                  {paid ? 'Yola çık' : 'Müşterinin ödemesi bekleniyor'}
                </Button>
              ) : null}

              {role === 'driver' && o.status === 'IN_TRANSIT' ? (
                <Button theme="green" disabled={busy} onPress={() => complete.mutate(o.id)}>
                  Teslim ettim
                </Button>
              ) : null}

              {role === 'customer' && o.status === 'IN_TRANSIT' ? (
                <Button theme="blue" onPress={() => router.push({ pathname: '/track/[loadId]', params: { loadId: o.loadId } })}>
                  Canlı takip
                </Button>
              ) : null}

              <Button onPress={() => router.push({ pathname: '/chat/[userId]', params: { userId: otherUserId } })}>
                Mesaj gönder
              </Button>
              {error ? <Paragraph color="red10">{errorMessage(error)}</Paragraph> : null}
            </YStack>
          );
        }}
      </QueryState>
    </Screen>
  );
}
