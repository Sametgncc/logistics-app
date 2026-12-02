import { router, useLocalSearchParams } from 'expo-router';
import { Button } from 'tamagui';
import { Placeholder, Screen } from '@/ui';

/** Karşı tarafın profili. Backend'de puan/yorum ve herkese açık profil ucu yok. */
export default function UserProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <Screen>
      <Placeholder
        title="Kullanıcı profili"
        note="Puan, yorum ve tamamlanan taşıma sayısı için backend'e uç eklenmeli."
      />
      <Button onPress={() => router.push({ pathname: '/chat/[userId]', params: { userId: id } })}>Mesaj gönder</Button>
    </Screen>
  );
}
