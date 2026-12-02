import { Placeholder, Screen } from '@/ui';

/** Sohbet listesi. Backend'de konuşma listesi ucu yok; eklenene kadar sohbetlere teklif ekranlarından girilir. */
export function MessagesScreen() {
  return (
    <Screen>
      <Placeholder
        title="Mesajlar"
        note="Konuşma listesi için backend'e /messages/conversations gibi bir uç eklenmeli. Şimdilik sohbet, teklif detayındaki 'Mesaj gönder' düğmesiyle açılıyor."
        endpoints={['/messages/history/{otherUserId}', 'STOMP /user/queue/messages']}
      />
    </Screen>
  );
}
