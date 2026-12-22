import { create } from 'zustand';
import { getUnreadApplicationsCountAsync } from '@/api/applications.api';

interface UnreadApplicationsState {
  unreadCounts: Record<number, number>;
  refreshUnreadCounts: (publicationIds: number[]) => Promise<void>;
}

// Last request sent per publication: a slower, older response must not bring back a badge already reset.
const latestRequests = new Map<number, symbol>();

export const useUnreadApplicationsStore = create<UnreadApplicationsState>((set) => ({
  unreadCounts: {},
  // shortcut: one request per publication, add a grouped backend endpoint if employers have many offers.
  refreshUnreadCounts: async (publicationIds) => {
    await Promise.all(
      publicationIds.map(async (publicationId) => {
        const request = Symbol();
        latestRequests.set(publicationId, request);
        try {
          const count = await getUnreadApplicationsCountAsync(publicationId);
          if (latestRequests.get(publicationId) !== request) return;
          set((state) => ({ unreadCounts: { ...state.unreadCounts, [publicationId]: count } }));
        } catch (err) {
          console.error('Erreur lors de la récupération des candidatures non lues:', err);
        }
      }),
    );
  },
}));
