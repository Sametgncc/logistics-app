import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button, Paragraph, Spinner } from 'tamagui';
import { z } from 'zod';
import { errorMessage } from '@/api/client';
import { authApi } from '@/api/endpoints';
import { useSession } from '@/stores/session';
import { Field, Screen } from '@/ui';

const schema = z.object({
  name: z.string().min(1, 'İsim gerekli'),
  lastName: z.string().min(1, 'Soyisim gerekli'),
  username: z.string().optional(),
  phone: z.string().min(10, 'Geçerli bir telefon gir'),
  address: z.string().min(1, 'Adres gerekli'),
});
type Form = z.infer<typeof schema>;

export default function CompleteProfile() {
  const { setUser, signOut } = useSession();
  const [error, setError] = useState<string | null>(null);
  const { control, handleSubmit, formState } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', lastName: '', username: '', phone: '', address: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setError(null);
    try {
      setUser(await authApi.completeProfile(values));
    } catch (e) {
      setError(errorMessage(e));
    }
  });

  return (
    <Screen>
      <Field control={control} name="name" label="Ad" />
      <Field control={control} name="lastName" label="Soyad" />
      <Field control={control} name="username" label="Kullanıcı adı (isteğe bağlı)" autoCapitalize="none" />
      <Field control={control} name="phone" label="Telefon" keyboardType="phone-pad" />
      <Field control={control} name="address" label="Adres" multiline />
      {error ? <Paragraph color="red10">{error}</Paragraph> : null}
      <Button theme="blue" onPress={() => onSubmit()} disabled={formState.isSubmitting}>
        {formState.isSubmitting ? <Spinner /> : 'Kaydet'}
      </Button>
      <Button variant="quiet" onPress={signOut}>
        Çıkış yap
      </Button>
    </Screen>
  );
}
