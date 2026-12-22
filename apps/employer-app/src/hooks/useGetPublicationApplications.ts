import { useState, useCallback, useRef } from 'react';
import { getPublicationApplicationsAsync } from '@/api/applications.api';
import { IPublicationApplication } from '@/types/application';

interface UseGetPublicationApplicationsReturn {
  mutateApplications: () => Promise<IPublicationApplication[] | null>;
  applications: IPublicationApplication[];
  isLoadingApplications: boolean;
  errorApplications: string | null;
}

export const useGetPublicationApplications = (
  publicationId: number,
): UseGetPublicationApplicationsReturn => {
  const [isLoadingApplications, setIsLoadingApplications] = useState(false);
  const [errorApplications, setErrorApplications] = useState<string | null>(null);
  const [applications, setApplications] = useState<IPublicationApplication[]>([]);
  const abortControllerRef = useRef<AbortController | null>(null);

  const mutateApplications = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsLoadingApplications(true);
    setErrorApplications(null);

    try {
      const data = await getPublicationApplicationsAsync(publicationId, controller.signal);
      setApplications(data);
      return data;
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') {
        return null;
      }

      const errorMessage =
        err instanceof Error
          ? err.message
          : 'Une erreur est survenue lors de la récupération des candidatures.';
      setErrorApplications(errorMessage);

      console.error('Erreur lors de la récupération des candidatures:', err);
      return null;
    } finally {
      // A cancelled request must not hide the loading state of the one that replaced it.
      if (abortControllerRef.current === controller) {
        setIsLoadingApplications(false);
        abortControllerRef.current = null;
      }
    }
  }, [publicationId]);

  return { mutateApplications, applications, isLoadingApplications, errorApplications };
};
