import { router } from 'expo-router';
import { Button, H3, Paragraph, Separator, XStack, YStack } from 'tamagui';
import { useUnreadCount } from '@/features/hooks';
import { useMode, type AppMode } from '@/stores/mode';
import { useSession } from '@/stores/session';
import { Screen } from '@/ui';

/** Profil + Müşteri/Sürücü mod geçişi + ayarlar (iki sekme grubunda da kullanılır) */
export function ProfileScreen() {
  const { user, signOut } = useSession();
  const { mode, setMode } = useMode();
  const unread = useUnreadCount();
  const approved = !!user?.driverApproved;

  const switchTo = (next: AppMode) => {
    if (next === 'driver' && !approved) return router.push('/driver/become');
    setMode(next);
    router.replace(next === 'driver' ? '/(driver)' : '/(customer)');
  };

  return (
    <Screen>
      <YStack gap="1">
        <H3>
          {user?.name} {user?.lastName}
        </H3>
        <Paragraph color="color10">{user?.email}</Paragraph>
        <Paragraph color="color10">{user?.phone}</Paragraph>
      </YStack>

      <YStack gap="2">
        <Paragraph fontWeight="600">Mod</Paragraph>
        <XStack gap="2">
          <Button flex={1} theme={mode === 'customer' ? 'blue' : undefined} onPress={() => switchTo('customer')}>
            Müşteri
          </Button>
          <Button flex={1} theme={mode === 'driver' ? 'blue' : undefined} onPress={() => switchTo('driver')}>
            {approved ? 'Sürücü' : 'Sürücü ol'}
          </Button>
        </XStack>
      </YStack>

      <Separator />
      <Button onPress={() => router.push('/notifications')}>
        {`Bildirimler${unread.data ? ` (${unread.data})` : ''}`}
      </Button>
      {approved ? <Button onPress={() => router.push('/vehicles')}>Araçlarım</Button> : null}
      <Button onPress={() => router.push('/driver/become')}>Sürücü belgelerim</Button>
      <Button onPress={() => router.push('/settings')}>Ayarlar</Button>
      <Button theme="red" onPress={signOut}>
        Çıkış yap
      </Button>
    </Screen>
  );
}
