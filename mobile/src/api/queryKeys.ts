/** Tüm TanStack Query anahtarları tek yerde; invalidate ederken buradan kullan. */
export const qk = {
  profile: ['profile'] as const,
  loads: {
    all: ['loads'] as const,
    mine: (customerId: number) => ['loads', 'mine', customerId] as const,
    open: ['loads', 'open'] as const,
    detail: (id: number) => ['loads', 'detail', id] as const,
  },
  routePlans: {
    all: ['routePlans'] as const,
    mine: (driverId: number) => ['routePlans', 'mine', driverId] as const,
    open: ['routePlans', 'open'] as const,
    detail: (id: number) => ['routePlans', 'detail', id] as const,
  },
  matches: {
    forLoad: (loadId: number) => ['matches', 'load', loadId] as const,
    forRoutePlan: (id: number) => ['matches', 'routePlan', id] as const,
  },
  offers: {
    all: ['offers'] as const,
    forLoad: (loadId: number) => ['offers', 'load', loadId] as const,
    forRoutePlan: (id: number) => ['offers', 'routePlan', id] as const,
    mine: (role: 'customer' | 'driver') => ['offers', 'mine', role] as const,
    recent: (role: 'customer' | 'driver') => ['offers', 'recent', role] as const,
  },
  vehicles: {
    mine: (ownerId: number) => ['vehicles', 'mine', ownerId] as const,
    detail: (id: number) => ['vehicles', 'detail', id] as const,
  },
  documents: { mine: (driverId: number) => ['documents', driverId] as const },
  notifications: {
    all: ['notifications'] as const,
    unread: ['notifications', 'unread'] as const,
  },
  chat: { history: (otherUserId: number) => ['chat', otherUserId] as const },
};
