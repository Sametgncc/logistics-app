import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button, Paragraph, Spinner } from 'tamagui';
import { z } from 'zod';
import { errorMessage } from '@/api/client';
import { authApi } from '@/api/endpoints';
import { Field, Screen } from '@/ui';

const schema = z.object({ code: z.string().min(4, 'Kodu gir') });
type Form = z.infer<typeof schema>;

/** Kayıt adım 2/3: e-postadaki kodu doğrula */
export default function Verify() {
  const { email } = useLocalSearchParams<{ email: string }>();
  const [error, setError] = useState<string | null>(null);
  const { control, handleSubmit, formState } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { code: '' },
  });

  const onSubmit = handleSubmit(async ({ code }) => {
    setError(null);
    try {
      await authApi.verify({ email, code });
      router.push({ pathname: '/(auth)/set-password', params: { email, code } });
    } catch (e) {
      setError(errorMessage(e));
    }
  });

  return (
    <Screen>
      <Paragraph color="color11">{email} adresine gönderilen kodu gir.</Paragraph>
      <Field control={control} name="code" label="Doğrulama kodu" keyboardType="number-pad" />
      {error ? <Paragraph color="red10">{error}</Paragraph> : null}
      <Button theme="blue" onPress={() => onSubmit()} disabled={formState.isSubmitting}>
        {formState.isSubmitting ? <Spinner /> : 'Doğrula'}
      </Button>
      <Button variant="quiet" onPress={() => authApi.register({ email }).catch(() => {})}>
        Kodu tekrar gönder
      </Button>
    </Screen>
  );
}
