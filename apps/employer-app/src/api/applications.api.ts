import * as SecureStore from 'expo-secure-store';
import { apiFetch } from '@koudmain/ui/utils/api';
import { IPublicationApplication } from '@/types/application';

// Listing without a status filter also resets the publication's unread badge on the backend.
export const getPublicationApplicationsAsync = async (
  publicationId: number,
  signal?: AbortSignal,
): Promise<IPublicationApplication[]> => {
  const token = await SecureStore.getItemAsync('session');
  return apiFetch<IPublicationApplication[]>(`/applications?publicationId=${publicationId}`, {
    method: 'GET',
    token: token,
    signal,
  });
};
