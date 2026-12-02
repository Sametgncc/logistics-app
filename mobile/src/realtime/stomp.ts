import { Client, type IMessage } from '@stomp/stompjs';
import { qk } from '@/api/queryKeys';
import type { ChatMessageDto } from '@/api/types';
import { WS_URL } from '@/lib/config';
import { queryClient } from '@/lib/queryClient';

/**
 * Tek STOMP bağlantısı: sohbet (ve backend'e eklendiğinde canlı takip) bunun üzerinden akar.
 * Gelen olaylar ilgili TanStack Query önbelleğini tazeler.
 */
let client: Client | null = null;

export function connectRealtime(token: string) {
  disconnectRealtime();
  client = new Client({
    brokerURL: WS_URL,
    connectHeaders: { Authorization: `Bearer ${token}` },
    reconnectDelay: 5000,
    heartbeatIncoming: 10000,
    heartbeatOutgoing: 10000,
    // React Native WebSocket'i ile çalışması için gerekli ayarlar
    forceBinaryWSFrames: true,
    appendMissingNULLonIncoming: true,
    onConnect: () => {
      client?.subscribe('/user/queue/messages', (msg: IMessage) => {
        const m = JSON.parse(msg.body) as ChatMessageDto;
        if (m.senderId) queryClient.invalidateQueries({ queryKey: qk.chat.history(m.senderId) });
      });
      // TODO: canlı takip backend'e merge edilince: client.subscribe('/user/queue/tracking', ...)
    },
  });
  client.activate();
}

export function disconnectRealtime() {
  void client?.deactivate();
  client = null;
}

export function sendChatMessage(recipientId: number, content: string) {
  if (!client?.connected) throw new Error('Mesaj sunucusuna bağlı değil.');
  client.publish({ destination: '/app/chat/send', body: JSON.stringify({ recipientId, content }) });
}
