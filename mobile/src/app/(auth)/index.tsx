import { router } from 'expo-router';
import { Button, H1, Paragraph, YStack } from 'tamagui';

/** Karşılama / onboarding */
export default function Welcome() {
  return (
    <YStack flex={1} justify="center" p="6" gap="4" bg="background">
      <H1>Lojistik</H1>
      <Paragraph size="5" color="color11">
        Yükünü taşıyacak aracı bul ya da boş dönen aracına yük bul.
      </Paragraph>
      <YStack gap="3" mt="6">
        <Button theme="blue" onPress={() => router.push('/(auth)/register')}>
          Hesap oluştur
        </Button>
        <Button onPress={() => router.push('/(auth)/login')}>Giriş yap</Button>
      </YStack>
    </YStack>
  );
}
