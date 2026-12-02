import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Button, H4, Paragraph, Spinner } from 'tamagui';
import { z } from 'zod';
import { errorMessage } from '@/api/client';
import { useUpdateProfile } from '@/features/hooks';
import { API_URL } from '@/lib/config';
import { useSession } from '@/stores/session';
import { Field, Screen } from '@/ui';

const schema = z.object({
  name: z.string().min(1, 'İsim gerekli'),
  lastName: z.string().min(1, 'Soyisim gerekli'),
  phone: z.string().min(10, 'Geçerli bir telefon gir'),
  address: z.string().min(1, 'Adres gerekli'),
});
type Form = z.infer<typeof schema>;

/** Ayarlar: profil bilgilerini düzenle */
export default function Settings() {
  const user = useSession((s) => s.user);
  const update = useUpdateProfile();
  const { control, handleSubmit } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: user?.name ?? '',
      lastName: user?.lastName ?? '',
      phone: user?.phone ?? '',
      address: user?.address ?? '',
    },
  });

  return (
    <Screen>
      <H4>Profil bilgileri</H4>
      <Field control={control} name="name" label="Ad" />
      <Field control={control} name="lastName" label="Soyad" />
      <Field control={control} name="phone" label="Telefon" keyboardType="phone-pad" />
      <Field control={control} name="address" label="Adres" multiline />
      {update.error ? <Paragraph color="red10">{errorMessage(update.error)}</Paragraph> : null}
      {update.isSuccess ? <Paragraph color="green10">Kaydedildi.</Paragraph> : null}
      <Button theme="blue" onPress={() => handleSubmit((v) => update.mutate(v))()} disabled={update.isPending}>
        {update.isPending ? <Spinner /> : 'Kaydet'}
      </Button>
      <Paragraph mt="6" size="1" color="color10">
        API: {API_URL}
      </Paragraph>
    </Screen>
  );
}
