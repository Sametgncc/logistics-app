import { useQueryClient } from '@tanstack/react-query';
import * as Linking from 'expo-linking';
import { router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Button, Paragraph, Spinner } from 'tamagui';
import { errorMessage } from '@/api/client';
import { qk } from '@/api/queryKeys';
import { useCheckout } from '@/features/hooks';
import { formatPrice } from '@/lib/format';
import { Screen } from '@/ui';

/**
 * iyzico ödeme: backend Checkout Form URL'i döner, uygulama içi tarayıcıda açılır.
 * TODO (backend): iyzico callback sonrası yönlendirme şu an localhost:5000'e gidiyor;
 * uygulamaya dönmesi için lojistik://payment/result adresine yönlendirmeli.
 */
export default function Payment() {
  const offerId = Number(useLocalSearchParams<{ offerId: string }>().offerId);
  const checkout = useCheckout();
  const qc = useQueryClient();

  const pay = async () => {
    const res = await checkout.mutateAsync(offerId);
    const returnUrl = Linking.createURL('payment/result');
    await WebBrowser.openAuthSessionAsync(res.paymentPageUrl, returnUrl);
    await qc.invalidateQueries({ queryKey: qk.offers.all });
    router.replace({ pathname: '/payment/result', params: { offerId } });
  };

  return (
    <Screen>
      <Paragraph>
        Ödeme iyzico güvenli ödeme sayfasında yapılır. Ödeme tamamlanınca sürücü yola çıkabilir.
      </Paragraph>
      {checkout.data ? <Paragraph>Tutar: {formatPrice(checkout.data.amount, checkout.data.currency)}</Paragraph> : null}
      {checkout.error ? <Paragraph color="red10">{errorMessage(checkout.error)}</Paragraph> : null}
      <Button theme="blue" onPress={pay} disabled={checkout.isPending}>
        {checkout.isPending ? <Spinner /> : 'Ödemeye geç'}
      </Button>
    </Screen>
  );
}
