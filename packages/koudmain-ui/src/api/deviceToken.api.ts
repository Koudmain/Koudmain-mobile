import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { apiFetch } from '../utils/api';

// Token registered on the backend for this device, kept to unregister it at sign-out.
export const DEVICE_TOKEN_KEY = 'device_token';

export const registerDeviceToken = async (token: string, accessToken: string): Promise<void> => {
  await apiFetch('/push/device-tokens', {
    method: 'POST',
    token: accessToken,
    body: { token, platform: Platform.OS === 'ios' ? 'IOS' : 'ANDROID' },
  });
  await SecureStore.setItemAsync(DEVICE_TOKEN_KEY, token);
};

export const unregisterDeviceToken = async (token: string, accessToken: string): Promise<void> => {
  await apiFetch('/push/device-tokens', {
    method: 'DELETE',
    token: accessToken,
    body: { token },
  });
};
