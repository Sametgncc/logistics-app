import '@/stores/session';
import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { Spinner, TamaguiProvider, YStack } from 'tamagui';
import config from '../../tamagui.config';
import { queryClient } from '@/lib/queryClient';
import { connectRealtime, disconnectRealtime } from '@/realtime/stomp';
import { isProfileComplete, useSession } from '@/stores/session';

export default function RootLayout() {
  const scheme = useColorScheme();
  return (
    <QueryClientProvider client={queryClient}>
      <TamaguiProvider config={config} defaultTheme={scheme === 'dark' ? 'dark' : 'light'}>
        <StatusBar style="auto" />
        <RootNavigator />
      </TamaguiProvider>
    </QueryClientProvider>
  );
}

/**
 * Oturum durumuna göre hangi ekran gruplarının erişilebilir olduğunu belirler:
 *  - giriş yapılmamış → (auth)
 *  - giriş yapılmış ama profil eksik → complete-profile
 *  - tam kullanıcı → müşteri/sürücü sekmeleri ve detay ekranları
 */
function RootNavigator() {
  const { status, user, token, bootstrap } = useSession();

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    if (status === 'signedIn' && token) connectRealtime(token);
    return () => disconnectRealtime();
  }, [status, token]);

  if (status === 'loading') {
    return (
      <YStack flex={1} items="center" justify="center" bg="background">
        <Spinner size="large" />
      </YStack>
    );
  }

  const signedIn = status === 'signedIn';
  const complete = isProfileComplete(user);

  return (
    <Stack screenOptions={{ headerBackTitle: 'Geri' }}>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      </Stack.Protected>

      <Stack.Protected guard={signedIn && !complete}>
        <Stack.Screen name="complete-profile" options={{ title: 'Profilini tamamla' }} />
      </Stack.Protected>

      <Stack.Protected guard={signedIn && complete}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(customer)" options={{ headerShown: false }} />
        <Stack.Screen name="(driver)" options={{ headerShown: false }} />
        <Stack.Screen name="loads/new" options={{ title: 'Yük oluştur' }} />
        <Stack.Screen name="loads/[id]" options={{ title: 'Yük detayı' }} />
        <Stack.Screen name="route-plans/explore" options={{ title: 'Güzergâh keşfet' }} />
        <Stack.Screen name="route-plans/new" options={{ title: 'Güzergâh oluştur' }} />
        <Stack.Screen name="route-plans/[id]" options={{ title: 'Güzergâh detayı' }} />
        <Stack.Screen name="offers/new" options={{ title: 'Teklif ver' }} />
        <Stack.Screen name="offers/[id]" options={{ title: 'Teklif' }} />
        <Stack.Screen name="chat/[userId]" options={{ title: 'Sohbet' }} />
        <Stack.Screen name="track/[loadId]" options={{ title: 'Canlı takip' }} />
        <Stack.Screen name="payment/[offerId]" options={{ title: 'Ödeme' }} />
        <Stack.Screen name="payment/result" options={{ title: 'Ödeme sonucu' }} />
        <Stack.Screen name="driver/become" options={{ title: 'Sürücü ol' }} />
        <Stack.Screen name="vehicles/index" options={{ title: 'Araçlarım' }} />
        <Stack.Screen name="vehicles/new" options={{ title: 'Araç ekle' }} />
        <Stack.Screen name="vehicles/[id]" options={{ title: 'Araç' }} />
        <Stack.Screen name="notifications" options={{ title: 'Bildirimler' }} />
        <Stack.Screen name="users/[id]" options={{ title: 'Kullanıcı' }} />
        <Stack.Screen name="settings" options={{ title: 'Ayarlar' }} />
      </Stack.Protected>
    </Stack>
  );
}
