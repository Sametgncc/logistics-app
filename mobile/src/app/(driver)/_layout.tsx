import { Redirect, Tabs } from 'expo-router';
import { tabIcon } from '@/ui/tabIcon';
import { useSession } from '@/stores/session';

/** Sürücü modu sekmeleri. Onaylı sürücü değilse "Sürücü ol" akışına yönlendirir. */
export default function DriverTabs() {
  const approved = useSession((s) => !!s.user?.driverApproved);
  if (!approved) return <Redirect href="/driver/become" />;

  return (
    <Tabs>
      <Tabs.Screen name="index" options={{ title: 'Yük borsası', tabBarIcon: tabIcon('search-outline') }} />
      <Tabs.Screen name="routes" options={{ title: 'Güzergâhlarım', tabBarIcon: tabIcon('map-outline') }} />
      <Tabs.Screen name="active" options={{ title: 'Aktif iş', tabBarIcon: tabIcon('navigate-outline') }} />
      <Tabs.Screen name="messages" options={{ title: 'Mesajlar', tabBarIcon: tabIcon('chatbubbles-outline') }} />
      <Tabs.Screen name="profile" options={{ title: 'Profil', tabBarIcon: tabIcon('person-outline') }} />
      <Tabs.Screen name="offers" options={{ title: 'Tekliflerim', href: null }} />
    </Tabs>
  );
}
