/**
 * Backend DTO'larının TypeScript karşılıkları.
 * Kaynak: backend/src/main/java/com/logistics/backend/payload/** ve entity/enums/**
 * Backend'e springdoc-openapi eklendiğinde bu dosya openapi-typescript ile otomatik üretilebilir.
 */

// Java LocalDateTime: saat dilimi olmadan ISO metni, ör. "2026-12-02T14:30:00"
export type LocalDateTime = string;
// Java BigDecimal JSON'da sayı olarak gelir
export type Decimal = number;

// ---------- Enum'lar ----------
export type RoleType = 'CUSTOMER' | 'DRIVER' | 'ADMIN';
export type LoadStatus = 'OPEN' | 'MATCHED' | 'IN_TRANSIT' | 'DELIVERED' | 'CANCELLED';
export type MatchStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED' | 'COMPLETED';
export type OfferDirection = 'DRIVER_TO_CUSTOMER' | 'CUSTOMER_TO_DRIVER';
export type OfferStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'COUNTERED'
  | 'IN_TRANSIT'
  | 'COMPLETED';
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'SETTLEMENT_PENDING';
export type RoutePlanStatus = 'OPEN' | 'FULL' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
export type VehicleType = 'TRUCK' | 'VAN' | 'PICKUP' | 'TRAILER' | 'MINI_TRUCK';
export type DriverDocumentType =
  | 'DRIVER_LICENSE'
  | 'SRC_CERTIFICATE'
  | 'PSYCHOTECHNICAL_CERTIFICATE'
  | 'VEHICLE_REGISTRATION'
  | 'INSURANCE'
  | 'OTHER';
export type DriverDocumentStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type NotificationType =
  | 'TRANSPORT_OFFER_CREATED'
  | 'TRANSPORT_OFFER_COUNTERED'
  | 'TRANSPORT_OFFER_ACCEPTED'
  | 'TRANSPORT_OFFER_REJECTED'
  | 'TRANSPORT_OFFER_CANCELLED'
  | 'LOAD_MATCH_CREATED'
  | 'DRIVER_DOCUMENT_APPROVED'
  | 'DRIVER_DOCUMENT_REJECTED';

// ---------- Ortak zarf ----------
/** /auth/* ve /user/* uçlarının döndüğü sarmalayıcı */
export interface ResponseMessage<T> {
  object: T;
  message: string;
  httpStatus: string;
}

/** GlobalExceptionHandler gövdesi */
export interface ApiErrorBody {
  timestamp?: string;
  status?: number;
  message?: string;
  errors?: Record<string, string>;
}

// ---------- Kullanıcı ----------
export interface UserResponse {
  userId: number;
  email: string;
  name?: string | null;
  lastName?: string | null;
  username?: string | null;
  address?: string | null;
  phone?: string | null;
  role?: { id?: number; role?: RoleType } | null;
  emailVerified: boolean;
  enabled?: boolean | null;
  token?: string | null;
  driverApproved?: boolean | null;
}

export interface RegisterRequest {
  email: string;
}
export interface VerifyRequest {
  email: string;
  code: string;
}
export interface SetPasswordRequest {
  email: string;
  password: string;
  code: string;
}
export interface LoginRequest {
  email: string;
  password: string;
}
export interface CompleteProfileRequest {
  name: string;
  lastName: string;
  username?: string;
  address: string;
  phone: string;
}
export type UpdateUserRequest = Partial<CompleteProfileRequest>;

// ---------- Yük ----------
export interface LoadResponse {
  id: number;
  customerId: number;
  customerName?: string;
  customerEmail?: string;
  pickupCity: string;
  pickupLat: Decimal;
  pickupLng: Decimal;
  deliveryCity: string;
  deliveryLat: Decimal;
  deliveryLng: Decimal;
  weightKg: Decimal;
  volumeM3: Decimal;
  pickupTime: LocalDateTime;
  deliveryDeadline?: LocalDateTime | null;
  description?: string | null;
  status: LoadStatus;
  createdAt: LocalDateTime;
}

export interface CreateLoadRequest {
  customerId: number;
  pickupCity: string;
  pickupLat: Decimal;
  pickupLng: Decimal;
  deliveryCity: string;
  deliveryLat: Decimal;
  deliveryLng: Decimal;
  weightKg: Decimal;
  volumeM3: Decimal;
  pickupTime: LocalDateTime;
  deliveryDeadline?: LocalDateTime;
  description?: string;
}
export type UpdateLoadRequest = Partial<Omit<CreateLoadRequest, 'customerId'>>;

// ---------- Güzergâh ----------
export interface RoutePlanResponse {
  id: number;
  driverId: number;
  driverFullName?: string;
  vehicleId: number;
  plateNumber?: string;
  originCity: string;
  originLat: Decimal;
  originLng: Decimal;
  destinationCity: string;
  destinationLat: Decimal;
  destinationLng: Decimal;
  departureTime: LocalDateTime;
  estimatedArrivalTime?: LocalDateTime | null;
  availableCapacityKg: Decimal;
  availableCapacityVolumeM3: Decimal;
  status: RoutePlanStatus;
  notes?: string | null;
}

export interface CreateRoutePlanRequest {
  driverId: number;
  vehicleId: number;
  originCity: string;
  originLat: Decimal;
  originLng: Decimal;
  destinationCity: string;
  destinationLat: Decimal;
  destinationLng: Decimal;
  departureTime: LocalDateTime;
  estimatedArrivalTime?: LocalDateTime;
  availableCapacityKg: Decimal;
  availableCapacityVolumeM3: Decimal;
  notes?: string;
}
export type UpdateRoutePlanRequest = Partial<Omit<CreateRoutePlanRequest, 'driverId'>>;

// ---------- Eşleşme ----------
export interface LoadMatchResponse {
  id: number;
  loadId: number;
  pickupCity: string;
  pickupLat: Decimal;
  pickupLng: Decimal;
  deliveryCity: string;
  deliveryLat: Decimal;
  deliveryLng: Decimal;
  weightKg: Decimal;
  volumeM3: Decimal;
  routePlanId: number;
  driverId: number;
  driverName?: string;
  originCity: string;
  destinationCity: string;
  availableCapacityKg: Decimal;
  availableCapacityVolumeM3: Decimal;
  matchScore: Decimal;
  status: MatchStatus;
  loadStatus: LoadStatus;
  routePlanStatus: RoutePlanStatus;
  note?: string | null;
  createdAt: LocalDateTime;
  directRouteDistanceKm?: number | null;
  routeWithLoadDistanceKm?: number | null;
  deviationKm?: number | null;
}

// ---------- Teklif ----------
export interface TransportOfferResponse {
  id: number;
  loadId: number;
  loadMatchId?: number | null;
  pickupCity: string;
  deliveryCity: string;
  loadStatus: LoadStatus;
  routePlanId: number;
  originCity: string;
  destinationCity: string;
  routePlanStatus: RoutePlanStatus;
  driverId: number;
  driverName?: string;
  driverEmail?: string;
  customerId: number;
  customerName?: string;
  customerEmail?: string;
  offeredById: number;
  offeredByEmail?: string;
  direction: OfferDirection;
  price: Decimal;
  message?: string | null;
  status: OfferStatus;
  paymentStatus?: PaymentStatus | null;
  createdAt: LocalDateTime;
  respondedAt?: LocalDateTime | null;
}

export interface CreateTransportOfferRequest {
  loadId: number;
  routePlanId: number;
  direction: OfferDirection;
  price: Decimal;
  message?: string;
}
export interface CounterTransportOfferRequest {
  price: Decimal;
  message?: string;
}

// ---------- Araç ----------
export interface VehicleResponse {
  id: number;
  ownerId: number;
  ownerName?: string;
  ownerEmail?: string;
  plateNumber: string;
  vehicleType: VehicleType;
  capacityKg: Decimal;
  capacityVolumeM3: Decimal;
  active: boolean;
}
export interface CreateVehicleRequest {
  ownerId: number;
  plateNumber: string;
  vehicleType: VehicleType;
  capacityKg: Decimal;
  capacityVolumeM3: Decimal;
}
export type UpdateVehicleRequest = Partial<Omit<CreateVehicleRequest, 'ownerId'>>;

// ---------- Sürücü belgeleri ----------
export interface DriverDocumentResponse {
  id: number;
  driverId: number;
  driverName?: string;
  driverEmail?: string;
  documentType: DriverDocumentType;
  fileUrl: string;
  description?: string | null;
  status: DriverDocumentStatus;
  rejectionReason?: string | null;
  uploadedAt: LocalDateTime;
  reviewedAt?: LocalDateTime | null;
}
export interface CreateDriverDocumentRequest {
  driverId: number;
  documentType: DriverDocumentType;
  fileUrl: string;
  description?: string;
}

// ---------- Ödeme ----------
export interface CheckoutPaymentResponse {
  paymentId: number;
  status: PaymentStatus;
  amount: Decimal;
  currency: string;
  paymentPageUrl: string;
  token: string;
}

// ---------- Bildirim ----------
export interface NotificationResponse {
  id: number;
  userId: number;
  type: NotificationType;
  title: string;
  message: string;
  referenceType?: string | null;
  referenceId?: number | null;
  read: boolean;
  createdAt: LocalDateTime;
  readAt?: LocalDateTime | null;
}

// ---------- Sohbet ----------
export interface ChatMessageDto {
  id?: number;
  senderId?: number;
  recipientId: number;
  content: string;
  timestamp?: LocalDateTime;
}
