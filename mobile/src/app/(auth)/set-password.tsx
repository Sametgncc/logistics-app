import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button, Paragraph, Spinner } from 'tamagui';
import { z } from 'zod';
import { errorMessage } from '@/api/client';
import { authApi } from '@/api/endpoints';
import { useSession } from '@/stores/session';
import { Field, Screen } from '@/ui';

// Backend kuralı: en az 8 karakter, büyük + küçük harf, rakam ve özel karakter
const schema = z
  .object({
    password: z
      .string()
      .min(8, 'En az 8 karakter')
      .regex(/[A-Z]/, 'En az bir büyük harf')
      .regex(/[a-z]/, 'En az bir küçük harf')
      .regex(/\d/, 'En az bir rakam')
      .regex(/[^A-Za-z0-9]/, 'En az bir özel karakter'),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { path: ['confirm'], message: 'Şifreler eşleşmiyor' });
type Form = z.infer<typeof schema>;

/** Kayıt adım 3/3: şifre belirle → otomatik giriş */
export default function SetPassword() {
  const { email, code } = useLocalSearchParams<{ email: string; code: string }>();
  const signIn = useSession((s) => s.signIn);
  const [error, setError] = useState<string | null>(null);
  const { control, handleSubmit, formState } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { password: '', confirm: '' },
  });

  const onSubmit = handleSubmit(async ({ password }) => {
    setError(null);
    try {
      const user = await authApi.setPassword({ email, code, password });
      if (!user.token) throw new Error('Sunucu token döndürmedi.');
      await signIn(user.token, user);
    } catch (e) {
      setError(errorMessage(e));
    }
  });

  return (
    <Screen>
      <Field control={control} name="password" label="Şifre" secureTextEntry />
      <Field control={control} name="confirm" label="Şifre (tekrar)" secureTextEntry />
      {error ? <Paragraph color="red10">{error}</Paragraph> : null}
      <Button theme="blue" onPress={() => onSubmit()} disabled={formState.isSubmitting}>
        {formState.isSubmitting ? <Spinner /> : 'Kaydı tamamla'}
      </Button>
    </Screen>
  );
}
