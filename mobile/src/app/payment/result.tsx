import { router, useLocalSearchParams } from 'expo-router';
import { Button, H3, Paragraph } from 'tamagui';
import { useOffer } from '@/features/hooks';
import { Screen } from '@/ui';

/** iyzico dönüşü (deep link: lojistik://payment/result) */
export default function PaymentResult() {
  const { offerId } = useLocalSearchParams<{ offerId?: string }>();
  const offer = useOffer(Number(offerId ?? 0), 'customer');
  const status = offer.data?.paymentStatus;

  return (
    <Screen items="center" justify="center">
      <H3>{status === 'PAID' ? 'Ödeme alındı' : status === 'FAILED' ? 'Ödeme başarısız' : 'Ödeme kontrol ediliyor'}</H3>
      <Paragraph text="center" color="color11">
        {status === 'PAID'
          ? 'Sürücüye haber verildi, yola çıktığında canlı takip edebilirsin.'
          : 'Durum birkaç saniye içinde güncellenir.'}
      </Paragraph>
      <Button onPress={() => offer.refetch()}>Yenile</Button>
      <Button theme="blue" onPress={() => router.replace('/')}>
        Ana sayfaya dön
      </Button>
    </Screen>
  );
}
