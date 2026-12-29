import * as SecureStore from 'expo-secure-store';
import { apiFetch } from '@koudmain/ui/utils/api';
import { ApplicationDecision, IPublicationApplication } from '@/types/application';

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

export const getUnreadApplicationsCountAsync = async (publicationId: number): Promise<number> => {
  const token = await SecureStore.getItemAsync('session');
  const { count } = await apiFetch<{ count: number }>(
    `/applications/unread-count?publicationId=${publicationId}`,
    { method: 'GET', token: token },
  );
  return count;
};

export const updateApplicationStatusAsync = async (
  applicationId: number,
  status: ApplicationDecision,
): Promise<void> => {
  const token = await SecureStore.getItemAsync('session');
  await apiFetch(`/applications/${applicationId}/status`, {
    method: 'PATCH',
    token: token,
    body: { status },
  });
};
