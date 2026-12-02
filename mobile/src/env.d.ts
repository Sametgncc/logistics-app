// Expo, EXPO_PUBLIC_* ile başlayan ortam değişkenlerini derleme sırasında koda gömer.
declare const process: { env: { EXPO_PUBLIC_API_URL?: string; [key: string]: string | undefined } };
