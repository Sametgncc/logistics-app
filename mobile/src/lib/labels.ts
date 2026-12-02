import type {
  DriverDocumentStatus,
  DriverDocumentType,
  LoadStatus,
  OfferStatus,
  RoutePlanStatus,
  VehicleType,
} from '@/api/types';

export const loadStatusLabel: Record<LoadStatus, string> = {
  OPEN: 'Açık',
  MATCHED: 'Eşleşti',
  IN_TRANSIT: 'Yolda',
  DELIVERED: 'Teslim edildi',
  CANCELLED: 'İptal',
};

export const offerStatusLabel: Record<OfferStatus, string> = {
  PENDING: 'Bekliyor',
  ACCEPTED: 'Kabul edildi',
  REJECTED: 'Reddedildi',
  CANCELLED: 'İptal',
  COUNTERED: 'Karşı teklif',
  IN_TRANSIT: 'Yolda',
  COMPLETED: 'Tamamlandı',
};

export const routePlanStatusLabel: Record<RoutePlanStatus, string> = {
  OPEN: 'Açık',
  FULL: 'Dolu',
  IN_PROGRESS: 'Yolda',
  COMPLETED: 'Tamamlandı',
  CANCELLED: 'İptal',
};

export const vehicleTypeLabel: Record<VehicleType, string> = {
  TRUCK: 'Tır / Kamyon',
  VAN: 'Panelvan',
  PICKUP: 'Kamyonet',
  TRAILER: 'Römork',
  MINI_TRUCK: 'Kamyonet (mini)',
};

export const documentTypeLabel: Record<DriverDocumentType, string> = {
  DRIVER_LICENSE: 'Ehliyet',
  SRC_CERTIFICATE: 'SRC belgesi',
  PSYCHOTECHNICAL_CERTIFICATE: 'Psikoteknik belgesi',
  VEHICLE_REGISTRATION: 'Araç ruhsatı',
  INSURANCE: 'Sigorta',
  OTHER: 'Diğer',
};

export const documentStatusLabel: Record<DriverDocumentStatus, string> = {
  PENDING: 'İncelemede',
  APPROVED: 'Onaylandı',
  REJECTED: 'Reddedildi',
};
