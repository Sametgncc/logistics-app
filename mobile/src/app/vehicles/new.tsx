import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useForm } from 'react-hook-form';
import { Button, Paragraph, Spinner } from 'tamagui';
import { z } from 'zod';
import { errorMessage } from '@/api/client';
import type { VehicleType } from '@/api/types';
import { useCreateVehicle } from '@/features/hooks';
import { toNumber } from '@/lib/format';
import { positiveNumber } from '@/lib/formSchemas';
import { vehicleTypeLabel } from '@/lib/labels';
import { ChoiceField, Field, Screen } from '@/ui';

const schema = z.object({
  plateNumber: z.string().min(1, 'Plaka gerekli').max(20),
  vehicleType: z.string().min(1, 'Araç tipi seç'),
  capacityKg: positiveNumber(),
  capacityVolumeM3: positiveNumber(),
});
type Form = z.infer<typeof schema>;

/** Araç ekle */
export default function NewVehicle() {
  const create = useCreateVehicle();
  const { control, handleSubmit } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { plateNumber: '', vehicleType: '', capacityKg: '', capacityVolumeM3: '' },
  });

  const onSubmit = handleSubmit(async (v) => {
    await create.mutateAsync({
      plateNumber: v.plateNumber.toUpperCase().replace(/\s+/g, ' ').trim(),
      vehicleType: v.vehicleType as VehicleType,
      capacityKg: toNumber(v.capacityKg),
      capacityVolumeM3: toNumber(v.capacityVolumeM3),
    });
    router.back();
  });

  return (
    <Screen>
      <Field control={control} name="plateNumber" label="Plaka" autoCapitalize="characters" />
      <ChoiceField
        control={control}
        name="vehicleType"
        label="Araç tipi"
        options={Object.entries(vehicleTypeLabel).map(([value, label]) => ({ value, label }))}
      />
      <Field control={control} name="capacityKg" label="Kapasite (kg)" keyboardType="decimal-pad" />
      <Field control={control} name="capacityVolumeM3" label="Hacim (m³)" keyboardType="decimal-pad" />
      {create.error ? <Paragraph color="red10">{errorMessage(create.error)}</Paragraph> : null}
      <Button theme="blue" onPress={() => onSubmit()} disabled={create.isPending}>
        {create.isPending ? <Spinner /> : 'Kaydet'}
      </Button>
    </Screen>
  );
}
