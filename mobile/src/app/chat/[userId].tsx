import { useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Button, Input, Paragraph, XStack, YStack } from 'tamagui';
import { errorMessage } from '@/api/client';
import { qk } from '@/api/queryKeys';
import { useChatHistory } from '@/features/hooks';
import { formatDateTime } from '@/lib/format';
import { sendChatMessage } from '@/realtime/stomp';
import { useSession } from '@/stores/session';
import { QueryState, Screen } from '@/ui';

/** Sohbet: geçmiş REST'ten, yeni mesajlar STOMP'tan */
export default function Chat() {
  const otherUserId = Number(useLocalSearchParams<{ userId: string }>().userId);
  const me = useSession((s) => s.user?.userId);
  const history = useChatHistory(otherUserId);
  const qc = useQueryClient();
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);

  const send = () => {
    const content = text.trim();
    if (!content) return;
    try {
      sendChatMessage(otherUserId, content);
      setText('');
      setError(null);
      // Gönderene yankı gelmediği için kısa süre sonra geçmişi tazele
      setTimeout(() => qc.invalidateQueries({ queryKey: qk.chat.history(otherUserId) }), 500);
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <YStack flex={1} bg="background">
      <Screen>
        <QueryState query={history} empty="Henüz mesaj yok. İlk mesajı sen yaz.">
          {(msgs) => (
            <YStack gap="2">
              {msgs.map((m, i) => {
                const mine = m.senderId === me;
                return (
                  <YStack
                    key={m.id ?? i}
                    self={mine ? 'flex-end' : 'flex-start'}
                    bg={mine ? 'blue5' : 'color3'}
                    p="2"
                    rounded="4"
                    maxW="80%"
                  >
                    <Paragraph>{m.content}</Paragraph>
                    <Paragraph size="1" color="color10">
                      {formatDateTime(m.timestamp)}
                    </Paragraph>
                  </YStack>
                );
              })}
            </YStack>
          )}
        </QueryState>
      </Screen>
      {error ? (
        <Paragraph px="4" color="red10">
          {error}
        </Paragraph>
      ) : null}
      <XStack p="3" gap="2" borderTopWidth={1} borderColor="borderColor">
        <Input flex={1} value={text} onChangeText={setText} placeholder="Mesaj yaz" onSubmitEditing={send} />
        <Button theme="blue" onPress={send}>
          Gönder
        </Button>
      </XStack>
    </YStack>
  );
}
