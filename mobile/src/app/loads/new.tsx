import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useForm } from 'react-hook-form';
import { Button, Paragraph, Spinner } from 'tamagui';
import { z } from 'zod';
import { errorMessage } from '@/api/client';
import { useCreateLoad } from '@/features/hooks';
import { CITIES, findCity } from '@/lib/cities';
import { parseFormDateTime, toNumber, tomorrowAt9 } from '@/lib/format';
import { formDateTime, optionalFormDateTime, positiveNumber } from '@/lib/formSchemas';
import { ChoiceField, Field, Screen } from '@/ui';

const schema = z
  .object({
    pickupCity: z.string().min(1, 'Nereden?'),
    deliveryCity: z.string().min(1, 'Nereye?'),
    weightKg: positiveNumber(),
    volumeM3: positiveNumber(),
    pickupTime: formDateTime(),
    deliveryDeadline: optionalFormDateTime(),
    description: z.string().max(500, 'En fazla 500 karakter'),
  })
  .refine((v) => v.pickupCity !== v.deliveryCity, {
    path: ['deliveryCity'],
    message: 'Varış, çıkıştan farklı olmalı',
  });
type Form = z.infer<typeof schema>;

const cityOptions = CITIES.map((c) => ({ value: c.name, label: c.name }));

/**
 * Yük oluştur. TODO: çok adımlı sihirbaz (nereden → nereye → ölçü → tarih),
 * haritadan konum seçimi ve tarih seçici.
 */
export default function NewLoad() {
  const create = useCreateLoad();
  const { control, handleSubmit } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: {
      pickupCity: '',
      deliveryCity: '',
      weightKg: '',
      volumeM3: '',
      pickupTime: tomorrowAt9(),
      deliveryDeadline: '',
      description: '',
    },
  });

  const onSubmit = handleSubmit(async (v) => {
    const from = findCity(v.pickupCity)!;
    const to = findCity(v.deliveryCity)!;
    const load = await create.mutateAsync({
      pickupCity: from.name,
      pickupLat: from.lat,
      pickupLng: from.lng,
      deliveryCity: to.name,
      deliveryLat: to.lat,
      deliveryLng: to.lng,
      weightKg: toNumber(v.weightKg),
      volumeM3: toNumber(v.volumeM3),
      pickupTime: parseFormDateTime(v.pickupTime)!,
      deliveryDeadline: parseFormDateTime(v.deliveryDeadline) ?? undefined,
      description: v.description || undefined,
    });
    router.replace({ pathname: '/loads/[id]', params: { id: load.id } });
  });

  return (
    <Screen>
      <ChoiceField control={control} name="pickupCity" label="Nereden" options={cityOptions} />
      <ChoiceField control={control} name="deliveryCity" label="Nereye" options={cityOptions} />
      <Field control={control} name="weightKg" label="Ağırlık (kg)" keyboardType="decimal-pad" />
      <Field control={control} name="volumeM3" label="Hacim (m³)" keyboardType="decimal-pad" />
      <Field control={control} name="pickupTime" label="Yükleme zamanı (YYYY-AA-GG SS:DD)" />
      <Field control={control} name="deliveryDeadline" label="Son teslim (isteğe bağlı)" />
      <Field control={control} name="description" label="Açıklama" multiline />
      {create.error ? <Paragraph color="red10">{errorMessage(create.error)}</Paragraph> : null}
      <Button theme="blue" onPress={() => onSubmit()} disabled={create.isPending}>
        {create.isPending ? <Spinner /> : 'Yükü yayınla'}
      </Button>
    </Screen>
  );
}
