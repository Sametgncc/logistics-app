/**
 * Backend uç noktalarının tipli sarmalayıcıları. Ekranlar bunları doğrudan değil,
 * src/features/* altındaki TanStack Query hook'ları üzerinden kullanır.
 *
 * Not: Bazı uçlar şu an kimlik bilgisini (customerId, driverId, ownerId) istemciden alıyor.
 * Backend'deki sahiplik düzeltmesi bunları token'dan okumaya geçtiğinde yalnızca bu dosya değişir.
 */
import { api } from './client';
import type * as T from './types';

const data = <R>(p: Promise<{ data: R }>) => p.then((r) => r.data);
const unwrap = <R>(p: Promise<{ data: T.ResponseMessage<R> }>) => p.then((r) => r.data.object);

export const authApi = {
  login: (body: T.LoginRequest) => unwrap<T.UserResponse>(api.post('/auth/login', body)),
  /** E-postaya doğrulama kodu gönderir */
  register: (body: T.RegisterRequest) => unwrap<T.UserResponse>(api.post('/auth/register', body)),
  verify: (body: T.VerifyRequest) => unwrap<T.UserResponse>(api.post('/auth/verify', body)),
  /** Şifreyi belirler ve token ile kullanıcıyı döner (otomatik giriş) */
  setPassword: (body: T.SetPasswordRequest) =>
    unwrap<T.UserResponse>(api.post('/auth/set-password', body)),
  /** Google ID token → sistem JWT'si (düz metin döner) */
  google: (idToken: string) => data<string>(api.post('/auth/google', { token: idToken })),
  completeProfile: (body: T.CompleteProfileRequest) =>
    unwrap<T.UserResponse>(api.post('/auth/complete-profile', body)),
};

export const userApi = {
  profile: () => unwrap<T.UserResponse>(api.get('/user/profile')),
  update: (body: T.UpdateUserRequest) => unwrap<T.UserResponse>(api.patch('/user/update', body)),
};

export const loadsApi = {
  create: (body: T.CreateLoadRequest) => data<T.LoadResponse>(api.post('/loads', body)),
  mine: (customerId: number) =>
    data<T.LoadResponse[]>(api.get('/loads/my', { params: { customerId } })),
  byId: (id: number) => data<T.LoadResponse>(api.get(`/loads/${id}`)),
  open: () => data<T.LoadResponse[]>(api.get('/loads')),
  update: (id: number, body: T.UpdateLoadRequest) =>
    data<T.LoadResponse>(api.put(`/loads/${id}`, body)),
  cancel: (id: number) => data<T.LoadResponse>(api.patch(`/loads/${id}/cancel`)),
};

export const routePlansApi = {
  create: (body: T.CreateRoutePlanRequest) =>
    data<T.RoutePlanResponse>(api.post('/route-plans', body)),
  mine: (driverId: number) =>
    data<T.RoutePlanResponse[]>(api.get('/route-plans/my', { params: { driverId } })),
  byId: (id: number) => data<T.RoutePlanResponse>(api.get(`/route-plans/${id}`)),
  open: (status?: T.RoutePlanStatus) =>
    data<T.RoutePlanResponse[]>(api.get('/route-plans', { params: { status } })),
  update: (id: number, body: T.UpdateRoutePlanRequest) =>
    data<T.RoutePlanResponse>(api.put(`/route-plans/${id}`, body)),
  cancel: (id: number) => data<T.RoutePlanResponse>(api.patch(`/route-plans/${id}/cancel`)),
};

export const matchesApi = {
  forLoad: (loadId: number) =>
    data<T.LoadMatchResponse[]>(api.get(`/load-matches/loads/${loadId}`)),
  forRoutePlan: (routePlanId: number) =>
    data<T.LoadMatchResponse[]>(api.get(`/load-matches/route-plans/${routePlanId}`)),
  findRoutePlansForLoad: (loadId: number) =>
    data<T.LoadMatchResponse[]>(api.post(`/load-matches/loads/${loadId}/find-route-plans`)),
  findLoadsForRoutePlan: (routePlanId: number) =>
    data<T.LoadMatchResponse[]>(api.post(`/load-matches/route-plans/${routePlanId}/find-loads`)),
  previewLoadsForRoutePlan: (routePlanId: number) =>
    data<T.LoadMatchResponse[]>(
      api.get(`/load-matches/route-plans/${routePlanId}/suitable-loads/preview`),
    ),
};

export const offersApi = {
  create: (body: T.CreateTransportOfferRequest) =>
    data<T.TransportOfferResponse>(api.post('/transport-offers', body)),
  forLoad: (loadId: number) =>
    data<T.TransportOfferResponse[]>(api.get(`/transport-offers/loads/${loadId}`)),
  forRoutePlan: (routePlanId: number) =>
    data<T.TransportOfferResponse[]>(api.get(`/transport-offers/route-plans/${routePlanId}`)),
  mineAsDriver: () =>
    data<T.TransportOfferResponse[]>(api.get('/transport-offers/my-offers/driver')),
  mineAsCustomer: () =>
    data<T.TransportOfferResponse[]>(api.get('/transport-offers/my-offers/customer')),
  recentAsCustomer: () =>
    data<T.TransportOfferResponse[]>(api.get('/transport-offers/recent-operations/customer')),
  recentAsDriver: () =>
    data<T.TransportOfferResponse[]>(api.get('/transport-offers/recent-operations/driver')),
  counter: (offerId: number, body: T.CounterTransportOfferRequest) =>
    data<T.TransportOfferResponse>(api.post(`/transport-offers/${offerId}/counter`, body)),
  accept: (offerId: number) =>
    data<T.TransportOfferResponse>(api.patch(`/transport-offers/${offerId}/accept`)),
  reject: (offerId: number) =>
    data<T.TransportOfferResponse>(api.patch(`/transport-offers/${offerId}/reject`)),
  cancel: (offerId: number) =>
    data<T.TransportOfferResponse>(api.patch(`/transport-offers/${offerId}/cancel`)),
  startTransit: (offerId: number) =>
    data<T.TransportOfferResponse>(api.patch(`/transport-offers/${offerId}/start-transit`)),
  completeDelivery: (offerId: number) =>
    data<T.TransportOfferResponse>(api.patch(`/transport-offers/${offerId}/complete-delivery`)),
};

export const vehiclesApi = {
  create: (body: T.CreateVehicleRequest) => data<T.VehicleResponse>(api.post('/vehicles', body)),
  mine: (ownerId: number) =>
    data<T.VehicleResponse[]>(api.get('/vehicles/my', { params: { ownerId } })),
  byId: (id: number) => data<T.VehicleResponse>(api.get(`/vehicles/${id}`)),
  update: (id: number, body: T.UpdateVehicleRequest) =>
    data<T.VehicleResponse>(api.put(`/vehicles/${id}`, body)),
  deactivate: (id: number) => data<T.VehicleResponse>(api.patch(`/vehicles/${id}/deactivate`)),
  activate: (id: number) => data<T.VehicleResponse>(api.patch(`/vehicles/${id}/activate`)),
};

export const documentsApi = {
  upload: (body: T.CreateDriverDocumentRequest) =>
    data<T.DriverDocumentResponse>(api.post('/driver-documents', body)),
  forDriver: (driverId: number) =>
    data<T.DriverDocumentResponse[]>(api.get(`/driver-documents/driver/${driverId}`)),
};

export const paymentsApi = {
  checkout: (offerId: number) =>
    data<T.CheckoutPaymentResponse>(api.post('/payments/checkout', { offerId })),
};

export const notificationsApi = {
  mine: () => data<T.NotificationResponse[]>(api.get('/notifications/my')),
  unreadCount: () => data<{ unreadCount: number }>(api.get('/notifications/unread-count')),
  markRead: (id: number) => data<T.NotificationResponse>(api.patch(`/notifications/${id}/read`)),
};

export const messagesApi = {
  history: (otherUserId: number) =>
    data<T.ChatMessageDto[]>(api.get(`/messages/history/${otherUserId}`)),
};
