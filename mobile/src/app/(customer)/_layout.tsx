import { Redirect, Tabs } from 'expo-router';
import { useMode } from '@/stores/mode';
import { useSession } from '@/stores/session';
import { tabIcon } from '@/ui/tabIcon';

/** Müşteri modu sekmeleri */
export default function CustomerTabs() {
  // Sürücü modundaki onaylı kullanıcıyı açılışta sürücü sekmelerine gönder
  const mode = useMode((s) => s.mode);
  const approved = useSession((s) => !!s.user?.driverApproved);
  if (mode === 'driver' && approved) return <Redirect href="/driver" />;

  return (
    <Tabs>
      <Tabs.Screen name="index" options={{ title: 'Ana sayfa', tabBarIcon: tabIcon('home-outline') }} />
      <Tabs.Screen name="loads" options={{ title: 'Yüklerim', tabBarIcon: tabIcon('cube-outline') }} />
      <Tabs.Screen name="offers" options={{ title: 'Teklifler', tabBarIcon: tabIcon('pricetags-outline') }} />
      <Tabs.Screen name="messages" options={{ title: 'Mesajlar', tabBarIcon: tabIcon('chatbubbles-outline') }} />
      <Tabs.Screen name="profile" options={{ title: 'Profil', tabBarIcon: tabIcon('person-outline') }} />
    </Tabs>
  );
}
