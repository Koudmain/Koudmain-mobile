import { useCallback, useEffect } from 'react';
import { ActivityIndicator, AppState, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Text } from '@koudmain/ui/gluestack';
import { AppScrollView } from '@koudmain/ui/components/layout/AppScrollView';
import { useSession } from '@koudmain/ui/context/SessionContext';
import PubliCards from '@/components/PubliCards';
import EmptyPublications from '@/components/EmptyPublications';
import { useCompany } from '@/context/CompanyContext';
import { useGetPublications } from '@/hooks/useGetPublications';
import { useUnreadApplicationsStore } from '@/store/useUnreadApplicationsStore';
import { colors } from '@/constants/theme';
import { formatPublicationDateLabel, formatPublicationTimeLabel } from '@/utils/publicationFormat';

export default function Publication() {
  const { session } = useSession();
  const { activeCompanyId } = useCompany();
  const { mutatePublications, publications, isLoadingPublications, errorPublications } =
    useGetPublications();
  const unreadCounts = useUnreadApplicationsStore((state) => state.unreadCounts);
  const refreshUnreadCounts = useUnreadApplicationsStore((state) => state.refreshUnreadCounts);

  useFocusEffect(
    useCallback(() => {
      if (!session) return;

      void mutatePublications();
      const subscription = AppState.addEventListener('change', (state) => {
        if (state === 'active') void mutatePublications();
      });
      return () => subscription.remove();
    }, [session, mutatePublications]),
  );

  // Every reload of the publications also refreshes their unread badges.
  useEffect(() => {
    if (activeCompanyId == null) return;
    void refreshUnreadCounts(
      publications.filter((pub) => pub.companyId === Number(activeCompanyId)).map((pub) => pub.id),
    );
  }, [publications, activeCompanyId, refreshUnreadCounts]);

  const companyPublications = publications
    .filter((pub) => activeCompanyId != null && pub.companyId === Number(activeCompanyId))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  if (isLoadingPublications && companyPublications.length === 0) {
    return (
      <View className="flex-1 items-center justify-center bg-white dark:bg-primary pt-20">
        <ActivityIndicator color={colors.secondary.DEFAULT} />
      </View>
    );
  }

  if (errorPublications && companyPublications.length === 0) {
    return (
      <View className="flex-1 items-center justify-center bg-white dark:bg-primary pt-20 px-8">
        <Text className="text-sm text-gray-500 dark:text-neutral-400 text-center">
          Impossible de récupérer vos publications. Réessayez plus tard.
        </Text>
      </View>
    );
  }

  if (companyPublications.length === 0) {
    return (
      <AppScrollView contentContainerClassName="bg-white dark:bg-primary pt-20 flex-grow">
        <EmptyPublications />
      </AppScrollView>
    );
  }

  return (
    <AppScrollView contentContainerClassName="items-center pb-4 gap-4 bg-white dark:bg-primary">
      <Text className="self-start text-primary dark:text-primary-content text-4xl font-bold px-6 pt-4 mb-4">
        Mes publications
      </Text>
      {companyPublications.map((pub) => (
        <PubliCards
          key={pub.id}
          onPress={() =>
            router.push({
              pathname: '/applications/[publicationId]',
              params: { publicationId: pub.id, title: pub.title },
            })
          }
          data={{
            title: pub.title,
            date: formatPublicationDateLabel(pub.starting_date),
            description: pub.description,
            time: formatPublicationTimeLabel(pub.starting_date, pub.ending_date),
            views: Number(pub.views) || 0,
            clicks: Number(pub.clicks) || 0,
            unreadApplications: unreadCounts[pub.id] ?? 0,
            competences: pub.skills?.map((skill) => skill.name) ?? [],
          }}
        />
      ))}
    </AppScrollView>
  );
}
