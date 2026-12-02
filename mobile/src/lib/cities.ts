/**
 * Harita/adres arama eklenene kadar yük ve güzergâh formlarında kullanılan geçici şehir listesi.
 * Backend eşleştirmesi lat/lng ile çalıştığı için şehir merkezinin koordinatı gönderiliyor.
 * TODO: react-native-maps + adres arama (Google Places / Mapbox) ile değiştir.
 */
export interface City {
  name: string;
  lat: number;
  lng: number;
}

export const CITIES: City[] = [
  { name: 'Adana', lat: 37.0, lng: 35.3213 },
  { name: 'Ankara', lat: 39.9334, lng: 32.8597 },
  { name: 'Antalya', lat: 36.8969, lng: 30.7133 },
  { name: 'Bursa', lat: 40.1885, lng: 29.061 },
  { name: 'Diyarbakır', lat: 37.9144, lng: 40.2306 },
  { name: 'Erzurum', lat: 39.9055, lng: 41.2658 },
  { name: 'Eskişehir', lat: 39.7767, lng: 30.5206 },
  { name: 'Gaziantep', lat: 37.0662, lng: 37.3833 },
  { name: 'İstanbul', lat: 41.0082, lng: 28.9784 },
  { name: 'İzmir', lat: 38.4237, lng: 27.1428 },
  { name: 'Kayseri', lat: 38.7312, lng: 35.4787 },
  { name: 'Kocaeli', lat: 40.8533, lng: 29.8815 },
  { name: 'Konya', lat: 37.8746, lng: 32.4932 },
  { name: 'Mersin', lat: 36.8121, lng: 34.6415 },
  { name: 'Samsun', lat: 41.2867, lng: 36.33 },
  { name: 'Trabzon', lat: 41.0015, lng: 39.7178 },
];

export const findCity = (name: string) => CITIES.find((c) => c.name === name);
