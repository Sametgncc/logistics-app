import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button, Paragraph, Spinner } from 'tamagui';
import { z } from 'zod';
import { errorMessage } from '@/api/client';
import { authApi } from '@/api/endpoints';
import { Field, Screen } from '@/ui';

const schema = z.object({ email: z.email('Geçerli bir e-posta gir') });
type Form = z.infer<typeof schema>;

/** Kayıt adım 1/3: e-posta → doğrulama kodu gönderilir */
export default function Register() {
  const [error, setError] = useState<string | null>(null);
  const { control, handleSubmit, formState } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { email: '' },
  });

  const onSubmit = handleSubmit(async ({ email }) => {
    setError(null);
    try {
      await authApi.register({ email });
      router.push({ pathname: '/(auth)/verify', params: { email } });
    } catch (e) {
      setError(errorMessage(e));
    }
  });

  return (
    <Screen>
      <Paragraph color="color11">E-posta adresine 6 haneli bir doğrulama kodu göndereceğiz.</Paragraph>
      <Field control={control} name="email" label="E-posta" autoCapitalize="none" keyboardType="email-address" />
      {error ? <Paragraph color="red10">{error}</Paragraph> : null}
      <Button theme="blue" onPress={() => onSubmit()} disabled={formState.isSubmitting}>
        {formState.isSubmitting ? <Spinner /> : 'Kod gönder'}
      </Button>
    </Screen>
  );
}
