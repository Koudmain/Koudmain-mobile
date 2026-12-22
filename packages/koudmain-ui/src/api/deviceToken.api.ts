import { Platform } from 'react-native';
import { apiFetch } from '../utils/api';

export const registerDeviceToken = async (token: string, accessToken: string): Promise<void> => {
  await apiFetch('/push/device-tokens', {
    method: 'POST',
    token: accessToken,
    body: { token, platform: Platform.OS === 'ios' ? 'IOS' : 'ANDROID' },
  });
};
