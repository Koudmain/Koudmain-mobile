import { useState, useCallback } from 'react';
import { Alert } from 'react-native';
import { updateApplicationStatusAsync } from '@/api/applications.api';
import { ApplicationDecision } from '@/types/application';

interface UseUpdateApplicationStatusReturn {
  updateStatus: (applicationId: number, status: ApplicationDecision) => Promise<void>;
  isUpdating: boolean;
}

// onSettled also runs after a failure: a 409 means the list on screen is outdated.
export const useUpdateApplicationStatus = (
  onSettled: () => Promise<unknown>,
): UseUpdateApplicationStatusReturn => {
  const [isUpdating, setIsUpdating] = useState(false);

  const updateStatus = useCallback(
    async (applicationId: number, status: ApplicationDecision) => {
      setIsUpdating(true);
      try {
        await updateApplicationStatusAsync(applicationId, status);
      } catch (err: unknown) {
        if ((err as { status?: number }).status === 409) {
          Alert.alert('Candidature déjà traitée', 'Une réponse a déjà été donnée au candidat.');
        } else {
          console.error('Erreur lors de la mise à jour de la candidature:', err);
          Alert.alert('Erreur', "La réponse n'a pas pu être enregistrée. Réessayez plus tard.");
        }
      }
      setIsUpdating(false);
      void onSettled();
    },
    [onSettled],
  );

  return { updateStatus, isUpdating };
};
