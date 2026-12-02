# Expo istemcisi için API sözleşmesi

Bu not, React Native + Expo ile yazılacak yeni istemcinin backend ile nasıl konuşacağını özetler.

## Kimlik doğrulama

- Her istekte `Authorization: Bearer <jwt>` gönderin. JWT `/auth/login`, `/auth/set-password` veya `/auth/google` cevabındaki `object.token` alanındadır.
- **Kullanıcı kimliğini (customerId, driverId, ownerId) istemci göndermez.** Sunucu her zaman token'daki kullanıcıyı kullanır. Eski alanlar gövdede kalsa bile yok sayılır.
- Kayıt akışı: `POST /auth/register {email}` → e-postaya 6 haneli kod → `POST /auth/verify {email, code}` → `POST /auth/set-password {email, code, password}` (aynı kod, 10 dk geçerli, 5 hatalı denemede iptal).
- Şifremi unuttum: `POST /auth/forgot-password {email}` → yeni kod → `POST /auth/set-password {email, code, password}`.
- Google: `POST /auth/google {token: <Google ID token>}`. Cevap `/auth/login` ile aynı şekildedir. Expo'nun iOS/Android/Web OAuth client id'leri `GOOGLE_CLIENT_IDS` ortam değişkenine eklenmelidir.
- Admin tarafından pasifleştirilen kullanıcının token'ı artık çalışmaz (401).

## Hata formatı

Tüm hatalar aynı gövdeyle döner:

```json
{
  "timestamp": "2026-12-02T11:00:00Z",
  "status": 403,
  "error": "FORBIDDEN",
  "message": "Only the owner of this load can change it",
  "path": "/loads/12/cancel",
  "fieldErrors": { "pickupCity": "Pickup city cannot be blank" }
}
```

`error` değerleri: `UNAUTHORIZED` (401, tekrar giriş), `INVALID_CREDENTIALS` (401), `ACCOUNT_DISABLED` (403), `FORBIDDEN` (403), `NOT_FOUND` (404), `BAD_REQUEST` (400), `VALIDATION_FAILED` (400, `fieldErrors` ile), `MALFORMED_REQUEST`, `MISSING_PARAMETER`, `INVALID_PARAMETER`, `CONFLICT` (409), `INTERNAL_ERROR` (500).

## Sayfalama

Şu listeler sayfalıdır: `GET /loads` (açık yükler), `GET /route-plans` (açık rotalar), `GET /notifications/my`.

Parametreler: `?page=0&size=20&sort=createdAt,desc` (size en fazla 100). Cevap:

```json
{ "content": [...], "page": 0, "size": 20, "totalElements": 57, "totalPages": 3, "last": false }
```

## Sahiplik kuralları (özet)

| İşlem | Kim yapabilir |
| --- | --- |
| Yük güncelle / iptal | Yükün sahibi (yolda olan yük iptal edilemez) |
| Rota güncelle / iptal | Rotanın sürücüsü (yalnızca `OPEN` rota güncellenir, `IN_PROGRESS` iptal edilemez) |
| Teklifi kabul / reddet | Teklifi **alan** taraf (teklifi yapan kendi teklifini kabul edemez) |
| Teklifi iptal | Teklifi yapan |
| Teklif listesi (`/transport-offers/loads/{id}`, `/route-plans/{id}`) | Sahibi hepsini, diğerleri yalnızca kendi tekliflerini görür |
| Eşleşme kabul | Yükün sahibi |
| Eşleşme reddet | Yükün sahibi veya rotanın sürücüsü |
| Araç güncelle / aktif-pasif | Aracın sahibi veya ADMIN; `GET /vehicles` (tümü) yalnızca ADMIN |
| Sürücü belgesi görüntüle | Belgenin sahibi veya ADMIN; kendi belgeleri: `GET /driver-documents/my` |

## Taşıma ve ödeme akışı

1. Teklif kabul edilir → `PATCH /transport-offers/{id}/accept`
2. Müşteri ödeme başlatır → `POST /payments/checkout {offerId}` → `paymentPageUrl` WebView / tarayıcıda açılır.
3. iyzico ödeme sonrası `APP_PAYMENT_REDIRECT_BASE_URL` + `/success?paymentId=..` veya `/failed?paymentId=..` adresine yönlendirir. Expo'da bunu deep link olarak ayarlayın (örn. `nakliyeciniz://payment`).
4. Sürücü → `PATCH /transport-offers/{id}/start-transit` (ödeme alınmadan başlamaz).
5. Teslimat → `PATCH /transport-offers/{id}/complete-delivery`. Ödeme durumu `SETTLEMENT_PENDING` olur.

## WebSocket (sohbet + canlı takip)

- React Native: `@stomp/stompjs` ile `ws://<host>:8080/ws` (SockJS gerekmez). Tarayıcı: `/ws-logistics` (SockJS).
- `CONNECT` frame'inde `Authorization: Bearer <jwt>` header'ı zorunlu.
- Abone olunabilecek kanallar yalnızca kullanıcıya özel kuyruklardır: `/user/queue/messages`, `/user/queue/tracking`.
- Mesaj göndermek: `SEND /app/chat/send {recipientId, content}`.

## Yeni / değişen endpoint'ler

- `GET /transport-offers/{offerId}`: teklif detayı (yalnızca taraflar)
- `PATCH /notifications/read-all`: tümünü okundu yap
- `GET /driver-documents/my`
- `POST /auth/forgot-password`
- Kaldırıldı: `PATCH /load-matches/{id}/start-transit` ve `/complete-delivery` (yerine teklif üzerinden)
- `GET /loads/my`, `GET /route-plans/my`, `GET /vehicles/my` artık query parametresi istemez.
