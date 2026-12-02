import { Platform } from 'react-native';

const fallback = Platform.OS === 'android' ? 'http://10.0.2.2:8080' : 'http://localhost:8080';

/** Backend kök adresi. .env içindeki EXPO_PUBLIC_API_URL ile değiştir. */
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? fallback).replace(/\/$/, '');

/** STOMP için ham WebSocket adresi (SockJS'in /websocket yolu). */
export const WS_URL = `${API_URL.replace(/^http/, 'ws')}/ws-logistics/websocket`;
