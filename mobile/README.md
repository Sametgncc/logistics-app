# Lojistik — Mobil uygulama (Expo)

React Native + Expo ile yazılmış müşteri/sürücü uygulaması. Tek hesap, iki mod:
profil ekranındaki anahtarla **Müşteri** ↔ **Sürücü** arasında geçilir; sürücü modu
`driverApproved` olana kadar "Sürücü ol" akışına yönlendirir.

## Çalıştırma

```bash
cd mobile
npm install
cp .env.example .env      # EXPO_PUBLIC_API_URL'i backend adresine göre düzenle
npx expo start            # QR kodu Expo Go ile okut, ya da i / a / w tuşları
```

- Telefonda test ederken `localhost` çalışmaz: bilgisayarının yerel IP'sini yaz (ör. `http://192.168.1.20:8080`).
- Android emülatöründe `http://10.0.2.2:8080`.
- Tip kontrolü: `npm run typecheck`

## Yığın

| Katman | Seçim |
| --- | --- |
| Temel | Expo SDK 58, TypeScript strict |
| Navigasyon | expo-router (dosya tabanlı, `src/app`) |
| Sunucu verisi | TanStack Query v5 + axios |
| İstemci durumu | Zustand (oturum, mod) |
| UI | Tamagui v3 (`tamagui.config.ts`) |
| Formlar | react-hook-form + zod |
| Gerçek zamanlı | @stomp/stompjs (sohbet) |
| Token | expo-secure-store |
| Ödeme | expo-web-browser ile iyzico Checkout Form |

## Klasör yapısı

```
src/
  app/                 # ekranlar (expo-router)
    _layout.tsx        # provider'lar + oturum kapısı (Stack.Protected)
    (auth)/            # karşılama, giriş, kayıt → kod → şifre, şifremi unuttum
    complete-profile.tsx
    (customer)/        # sekmeler: Ana sayfa, Yüklerim, Teklifler, Mesajlar, Profil
    (driver)/          # sekmeler: Yük borsası, Güzergâhlarım, Aktif iş, Mesajlar, Profil
    loads/ route-plans/ offers/ payment/ chat/ track/ vehicles/ driver/ ...
  api/
    client.ts          # axios, Bearer token, hata → ApiError (Türkçe mesaj)
    endpoints.ts       # backend uçlarının tipli sarmalayıcıları
    types.ts           # backend DTO ve enum'ları
    queryKeys.ts
  features/
    hooks.ts           # tüm useQuery/useMutation hook'ları
    screens/           # iki sekme grubunda paylaşılan ekranlar
  realtime/stomp.ts    # tek STOMP bağlantısı → query invalidate
  stores/              # session (token, kullanıcı), mode (müşteri/sürücü)
  lib/                 # config, biçimlendirme, etiketler, geçici şehir listesi
  ui/                  # Screen, Field, ChoiceField, QueryState, InfoCard, Placeholder
```

## Backend'e bağlı açık işler

Bu ekranlar şimdilik yer tutucu ya da geçici çözümle çalışıyor:

- **Canlı takip** (`track/[loadId]`, aktif iş konum paylaşımı): `sam` branch'indeki API main'e gelince.
- **Şifremi unuttum**: `/auth/forgot-password` ve `/auth/reset-password` uçları yok.
- **Sohbet listesi**: konuşma listesi ucu yok; sohbet teklif detayından açılıyor.
- **Belge yükleme**: dosya yükleme ucu yok; şimdilik bağlantı (URL) giriliyor.
- **Ödeme dönüşü**: iyzico callback `localhost:5000`'e yönlendiriyor; `lojistik://payment/result` olmalı.
- **Teklif detayı**: tekil teklif ucu (`GET /transport-offers/{id}`) yok; "tekliflerim" listesinden okunuyor.
- **Kimlik parametreleri**: `customerId` / `driverId` / `ownerId` şu an istemciden gönderiliyor. Backend bunları
  token'dan okumaya geçince yalnızca `src/api/endpoints.ts` ve `src/features/hooks.ts` değişir.

## Sonraki adımlar

- Harita: `react-native-maps` + adres arama (şimdilik `lib/cities.ts` içindeki şehir merkezleri kullanılıyor)
- Tarih seçici (şimdilik `YYYY-AA-GG SS:DD` metni)
- Google / Apple ile giriş, push bildirim (development build gerektirir)
- i18n, testler (Jest + RNTL), EAS Build
