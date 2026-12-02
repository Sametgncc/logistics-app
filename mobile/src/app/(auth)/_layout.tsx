import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerBackTitle: 'Geri' }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ title: 'Giriş yap' }} />
      <Stack.Screen name="register" options={{ title: 'Kayıt ol' }} />
      <Stack.Screen name="verify" options={{ title: 'E-posta doğrulama' }} />
      <Stack.Screen name="set-password" options={{ title: 'Şifre belirle' }} />
      <Stack.Screen name="forgot-password" options={{ title: 'Şifremi unuttum' }} />
    </Stack>
  );
}
