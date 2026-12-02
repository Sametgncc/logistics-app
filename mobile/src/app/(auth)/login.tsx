import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button, Paragraph, Separator, Spinner } from 'tamagui';
import { z } from 'zod';
import { errorMessage } from '@/api/client';
import { authApi } from '@/api/endpoints';
import { useSession } from '@/stores/session';
import { Field, Screen } from '@/ui';

const schema = z.object({
  email: z.email('Geçerli bir e-posta gir'),
  password: z.string().min(1, 'Şifre gerekli'),
});
type Form = z.infer<typeof schema>;

export default function Login() {
  const signIn = useSession((s) => s.signIn);
  const [error, setError] = useState<string | null>(null);
  const { control, handleSubmit, formState } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setError(null);
    try {
      const user = await authApi.login(values);
      if (!user.token) throw new Error('Sunucu token döndürmedi.');
      await signIn(user.token, user);
    } catch (e) {
      setError(errorMessage(e));
    }
  });

  return (
    <Screen>
      <Field control={control} name="email" label="E-posta" autoCapitalize="none" keyboardType="email-address" />
      <Field control={control} name="password" label="Şifre" secureTextEntry />
      {error ? <Paragraph color="red10">{error}</Paragraph> : null}
      <Button theme="blue" onPress={() => onSubmit()} disabled={formState.isSubmitting}>
        {formState.isSubmitting ? <Spinner /> : 'Giriş yap'}
      </Button>
      <Link href="/(auth)/forgot-password">
        <Paragraph color="blue10">Şifremi unuttum</Paragraph>
      </Link>
      <Separator my="4" />
      {/* TODO: Google (expo-auth-session veya @react-native-google-signin) → authApi.google(idToken)
          ve iOS için Apple ile giriş (expo-apple-authentication). Development build gerektirir. */}
      <Button disabled>Google ile devam et (yakında)</Button>
      <Button disabled>Apple ile devam et (yakında)</Button>
    </Screen>
  );
}
