import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useForm } from 'react-hook-form';
import { Button, Paragraph, Spinner } from 'tamagui';
import { z } from 'zod';
import { errorMessage } from '@/api/client';
import { useCreateRoutePlan, useMyVehicles } from '@/features/hooks';
import { CITIES, findCity } from '@/lib/cities';
import { parseFormDateTime, toNumber, tomorrowAt9 } from '@/lib/format';
import { formDateTime, optionalFormDateTime, positiveNumber } from '@/lib/formSchemas';
import { ChoiceField, Field, Screen } from '@/ui';

const schema = z.object({
  vehicleId: z.number({ message: 'Araç seç' }),
  originCity: z.string().min(1, 'Kalkış?'),
  destinationCity: z.string().min(1, 'Varış?'),
  departureTime: formDateTime(),
  estimatedArrivalTime: optionalFormDateTime(),
  availableCapacityKg: positiveNumber(),
  availableCapacityVolumeM3: positiveNumber(),
  notes: z.string().max(500),
});
type Form = z.infer<typeof schema>;

const cityOptions = CITIES.map((c) => ({ value: c.name, label: c.name }));

/** Güzergâh oluştur (araç, kalkış, varış, boş kapasite) */
export default function NewRoutePlan() {
  const vehicles = useMyVehicles();
  const create = useCreateRoutePlan();
  const { control, handleSubmit } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: {
      originCity: '',
      destinationCity: '',
      departureTime: tomorrowAt9(),
      estimatedArrivalTime: '',
      availableCapacityKg: '',
      availableCapacityVolumeM3: '',
      notes: '',
    },
  });

  const onSubmit = handleSubmit(async (v) => {
    const from = findCity(v.originCity)!;
    const to = findCity(v.destinationCity)!;
    const plan = await create.mutateAsync({
      vehicleId: v.vehicleId,
      originCity: from.name,
      originLat: from.lat,
      originLng: from.lng,
      destinationCity: to.name,
      destinationLat: to.lat,
      destinationLng: to.lng,
      departureTime: parseFormDateTime(v.departureTime)!,
      estimatedArrivalTime: parseFormDateTime(v.estimatedArrivalTime) ?? undefined,
      availableCapacityKg: toNumber(v.availableCapacityKg),
      availableCapacityVolumeM3: toNumber(v.availableCapacityVolumeM3),
      notes: v.notes || undefined,
    });
    router.replace({ pathname: '/route-plans/[id]', params: { id: plan.id } });
  });

  const vehicleOptions = (vehicles.data ?? [])
    .filter((v) => v.active)
    .map((v) => ({ value: v.id, label: v.plateNumber }));

  return (
    <Screen>
      {vehicles.data && vehicleOptions.length === 0 ? (
        <Button onPress={() => router.push('/vehicles/new')}>Önce araç ekle</Button>
      ) : (
        <ChoiceField control={control} name="vehicleId" label="Araç" options={vehicleOptions} />
      )}
      <ChoiceField control={control} name="originCity" label="Kalkış" options={cityOptions} />
      <ChoiceField control={control} name="destinationCity" label="Varış" options={cityOptions} />
      <Field control={control} name="departureTime" label="Kalkış zamanı (YYYY-AA-GG SS:DD)" />
      <Field control={control} name="estimatedArrivalTime" label="Tahmini varış (isteğe bağlı)" />
      <Field control={control} name="availableCapacityKg" label="Boş kapasite (kg)" keyboardType="decimal-pad" />
      <Field control={control} name="availableCapacityVolumeM3" label="Boş hacim (m³)" keyboardType="decimal-pad" />
      <Field control={control} name="notes" label="Not" multiline />
      {create.error ? <Paragraph color="red10">{errorMessage(create.error)}</Paragraph> : null}
      <Button theme="blue" onPress={() => onSubmit()} disabled={create.isPending}>
        {create.isPending ? <Spinner /> : 'Güzergâhı yayınla'}
      </Button>
    </Screen>
  );
}
