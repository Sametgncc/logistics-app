/**
 * Sunucu verisi için TanStack Query hook'ları. Ekranlar API'ye yalnızca bunlar üzerinden erişir.
 * Büyüdükçe features/<alan>/hooks.ts olarak bölünebilir.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  documentsApi,
  loadsApi,
  matchesApi,
  messagesApi,
  notificationsApi,
  offersApi,
  paymentsApi,
  routePlansApi,
  userApi,
  vehiclesApi,
} from '@/api/endpoints';
import { qk } from '@/api/queryKeys';
import type * as T from '@/api/types';
import { useSession, useUserId } from '@/stores/session';

// ---------- Profil ----------
export function useUpdateProfile() {
  const setUser = useSession((s) => s.setUser);
  return useMutation({
    mutationFn: (body: T.UpdateUserRequest) => userApi.update(body),
    onSuccess: (user) => setUser(user),
  });
}

// ---------- Yükler ----------
export function useMyLoads() {
  const userId = useUserId();
  return useQuery({
    queryKey: qk.loads.mine(userId),
    queryFn: () => loadsApi.mine(userId),
    enabled: !!userId,
  });
}

export function useOpenLoads() {
  return useQuery({ queryKey: qk.loads.open, queryFn: loadsApi.open });
}

export function useLoad(id: number) {
  return useQuery({ queryKey: qk.loads.detail(id), queryFn: () => loadsApi.byId(id) });
}

export function useCreateLoad() {
  const qc = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: (body: Omit<T.CreateLoadRequest, 'customerId'>) =>
      loadsApi.create({ ...body, customerId: userId }),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.loads.all }),
  });
}

export function useCancelLoad() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: loadsApi.cancel,
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.loads.all }),
  });
}

// ---------- Güzergâhlar ----------
export function useMyRoutePlans() {
  const userId = useUserId();
  return useQuery({
    queryKey: qk.routePlans.mine(userId),
    queryFn: () => routePlansApi.mine(userId),
    enabled: !!userId,
  });
}

export function useOpenRoutePlans() {
  return useQuery({ queryKey: qk.routePlans.open, queryFn: () => routePlansApi.open('OPEN') });
}

export function useRoutePlan(id: number) {
  return useQuery({ queryKey: qk.routePlans.detail(id), queryFn: () => routePlansApi.byId(id) });
}

export function useCreateRoutePlan() {
  const qc = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: (body: Omit<T.CreateRoutePlanRequest, 'driverId'>) =>
      routePlansApi.create({ ...body, driverId: userId }),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.routePlans.all }),
  });
}

export function useCancelRoutePlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: routePlansApi.cancel,
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.routePlans.all }),
  });
}

// ---------- Eşleşmeler ----------
export function useLoadMatches(loadId: number) {
  return useQuery({
    queryKey: qk.matches.forLoad(loadId),
    queryFn: () => matchesApi.forLoad(loadId),
  });
}

export function useRoutePlanMatches(routePlanId: number) {
  return useQuery({
    queryKey: qk.matches.forRoutePlan(routePlanId),
    queryFn: () => matchesApi.forRoutePlan(routePlanId),
  });
}

// ---------- Teklifler ----------
export function useLoadOffers(loadId: number) {
  return useQuery({ queryKey: qk.offers.forLoad(loadId), queryFn: () => offersApi.forLoad(loadId) });
}

export function useRoutePlanOffers(routePlanId: number) {
  return useQuery({
    queryKey: qk.offers.forRoutePlan(routePlanId),
    queryFn: () => offersApi.forRoutePlan(routePlanId),
  });
}

export function useMyOffers(role: 'customer' | 'driver') {
  return useQuery({
    queryKey: qk.offers.mine(role),
    queryFn: role === 'customer' ? offersApi.mineAsCustomer : offersApi.mineAsDriver,
  });
}

export function useRecentOperations(role: 'customer' | 'driver') {
  return useQuery({
    queryKey: qk.offers.recent(role),
    queryFn: role === 'customer' ? offersApi.recentAsCustomer : offersApi.recentAsDriver,
  });
}

/** Teklifi id ile bulmak için backend'de tekil uç yok; kendi tekliflerim listesinden okunur. */
export function useOffer(offerId: number, role: 'customer' | 'driver') {
  const q = useMyOffers(role);
  return { ...q, data: q.data?.find((o) => o.id === offerId) };
}

function useOfferMutation<V>(fn: (v: V) => Promise<T.TransportOfferResponse>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.offers.all });
      qc.invalidateQueries({ queryKey: qk.loads.all });
      qc.invalidateQueries({ queryKey: qk.routePlans.all });
    },
  });
}

export const useCreateOffer = () => useOfferMutation(offersApi.create);
export const useAcceptOffer = () => useOfferMutation(offersApi.accept);
export const useRejectOffer = () => useOfferMutation(offersApi.reject);
export const useCancelOffer = () => useOfferMutation(offersApi.cancel);
export const useCounterOffer = () =>
  useOfferMutation((v: { offerId: number } & T.CounterTransportOfferRequest) =>
    offersApi.counter(v.offerId, { price: v.price, message: v.message }),
  );
export const useStartTransit = () => useOfferMutation(offersApi.startTransit);
export const useCompleteDelivery = () => useOfferMutation(offersApi.completeDelivery);

// ---------- Araçlar ----------
export function useMyVehicles() {
  const userId = useUserId();
  return useQuery({
    queryKey: qk.vehicles.mine(userId),
    queryFn: () => vehiclesApi.mine(userId),
    enabled: !!userId,
  });
}

export function useVehicle(id: number) {
  return useQuery({ queryKey: qk.vehicles.detail(id), queryFn: () => vehiclesApi.byId(id) });
}

export function useCreateVehicle() {
  const qc = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: (body: Omit<T.CreateVehicleRequest, 'ownerId'>) =>
      vehiclesApi.create({ ...body, ownerId: userId }),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.vehicles.mine(userId) }),
  });
}

// ---------- Sürücü belgeleri ----------
export function useMyDocuments() {
  const userId = useUserId();
  return useQuery({
    queryKey: qk.documents.mine(userId),
    queryFn: () => documentsApi.forDriver(userId),
    enabled: !!userId,
  });
}

export function useUploadDocument() {
  const qc = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: (body: Omit<T.CreateDriverDocumentRequest, 'driverId'>) =>
      documentsApi.upload({ ...body, driverId: userId }),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.documents.mine(userId) }),
  });
}

// ---------- Ödeme ----------
export function useCheckout() {
  return useMutation({ mutationFn: paymentsApi.checkout });
}

// ---------- Bildirimler ----------
export function useNotifications() {
  return useQuery({ queryKey: qk.notifications.all, queryFn: notificationsApi.mine });
}

export function useUnreadCount() {
  return useQuery({
    queryKey: qk.notifications.unread,
    queryFn: notificationsApi.unreadCount,
    select: (d) => d.unreadCount,
    refetchInterval: 60_000,
  });
}

export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notificationsApi.markRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.notifications.all }),
  });
}

// ---------- Sohbet ----------
export function useChatHistory(otherUserId: number) {
  return useQuery({
    queryKey: qk.chat.history(otherUserId),
    queryFn: () => messagesApi.history(otherUserId),
  });
}
