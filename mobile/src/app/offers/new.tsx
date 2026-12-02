import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { useForm } from 'react-hook-form';
import { Button, Paragraph, Spinner } from 'tamagui';
import { z } from 'zod';
import { errorMessage } from '@/api/client';
import type { OfferDirection } from '@/api/types';
import { useCreateOffer, useMyRoutePlans } from '@/features/hooks';
import { toNumber } from '@/lib/format';
import { positiveNumber } from '@/lib/formSchemas';
import { ChoiceField, Field, Screen } from '@/ui';

const schema = z.object({
  routePlanId: z.number({ message: 'Güzergâh seç' }),
  price: positiveNumber('Fiyat gir'),
  message: z.string().max(500),
});
type Form = z.infer<typeof schema>;

/**
 * Teklif ver. Müşteri bir eşleşmeden (routePlanId belli) ya da sürücü yük borsasından
 * (kendi güzergâhlarından birini seçer) gelir.
 */
export default function NewOffer() {
  const params = useLocalSearchParams<{ loadId: string; routePlanId?: string; direction: OfferDirection }>();
  const loadId = Number(params.loadId);
  const fixedRoute = params.routePlanId ? Number(params.routePlanId) : undefined;
  const myRoutes = useMyRoutePlans();
  const create = useCreateOffer();

  const { control, handleSubmit } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { routePlanId: fixedRoute, price: '', message: '' },
  });

  const onSubmit = handleSubmit(async (v) => {
    const offer = await create.mutateAsync({
      loadId,
      routePlanId: v.routePlanId,
      direction: params.direction,
      price: toNumber(v.price),
      message: v.message || undefined,
    });
    const role = params.direction === 'CUSTOMER_TO_DRIVER' ? 'customer' : 'driver';
    router.replace({ pathname: '/offers/[id]', params: { id: offer.id, role } });
  });

  return (
    <Screen>
      {fixedRoute == null ? (
        <ChoiceField
          control={control}
          name="routePlanId"
          label="Hangi güzergâhınla?"
          options={(myRoutes.data ?? [])
            .filter((r) => r.status === 'OPEN')
            .map((r) => ({ value: r.id, label: `${r.originCity} → ${r.destinationCity}` }))}
        />
      ) : null}
      <Field control={control} name="price" label="Fiyat (₺)" keyboardType="decimal-pad" />
      <Field control={control} name="message" label="Mesaj (isteğe bağlı)" multiline />
      {create.error ? <Paragraph color="red10">{errorMessage(create.error)}</Paragraph> : null}
      <Button theme="blue" onPress={() => onSubmit()} disabled={create.isPending}>
        {create.isPending ? <Spinner /> : 'Teklifi gönder'}
      </Button>
    </Screen>
  );
}
