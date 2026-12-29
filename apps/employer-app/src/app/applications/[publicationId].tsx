import { useCallback, useEffect } from 'react';
import {
  ActivityIndicator,
  AppState,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  View,
} from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Text } from '@koudmain/ui/gluestack';
import { colors } from '@/constants/theme';
import { useThemeColors } from '@/hooks/useThemeColors';
import { useGetPublicationApplications } from '@/hooks/useGetPublicationApplications';
import { ApplicationStatus, IPublicationApplication } from '@/types/application';

const STATUS_LABELS: Record<ApplicationStatus, string> = {
  Pending: 'En attente',
  Accepted: 'Acceptée',
  Rejected: 'Refusée',
};

const STATUS_CLASSES: Record<ApplicationStatus, string> = {
  Pending: 'bg-neutral-200 dark:bg-primary-hover',
  Accepted: 'bg-green-100 dark:bg-green-900',
  Rejected: 'bg-red-100 dark:bg-red-900',
};

function ApplicationItem({ application }: { application: IPublicationApplication }) {
  const { user } = application.workerProfile;

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => router.push(`/worker/${application.workerProfile.id}`)}
      className="flex-row items-center px-6 py-4 border-b border-neutral-200 dark:border-primary-hover"
    >
      <View className="w-10 h-10 rounded-full bg-secondary items-center justify-center mr-3">
        <Text className="text-white font-bold">{user.first_name.charAt(0)}</Text>
      </View>
      <View className="flex-1">
        <Text className="font-bold text-primary dark:text-white" numberOfLines={1}>
          {user.first_name} {user.last_name}
        </Text>
        <Text className="text-xs text-gray-500 dark:text-neutral-400">
          Postulé le {format(new Date(application.createdAt), 'd MMMM yyyy', { locale: fr })}
        </Text>
      </View>
      <View className={`rounded-full px-3 py-1 ${STATUS_CLASSES[application.status]}`}>
        <Text className="text-2xs text-primary dark:text-white">
          {STATUS_LABELS[application.status]}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

export default function PublicationApplications() {
  const { publicationId, title } = useLocalSearchParams<{
    publicationId: string;
    title?: string;
  }>();
  const { icon } = useThemeColors();
  const { mutateApplications, applications, isLoadingApplications, errorApplications } =
    useGetPublicationApplications(Number(publicationId));

  useFocusEffect(
    useCallback(() => {
      void mutateApplications();
    }, [mutateApplications]),
  );

  // Reload when the app comes back to the foreground: a push may have been missed meanwhile.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void mutateApplications();
    });
    return () => subscription.remove();
  }, [mutateApplications]);

  const isFirstLoad = isLoadingApplications && applications.length === 0;

  return (
    <View className="flex-1 bg-white dark:bg-primary">
      <View className="flex-row items-center px-2 py-2">
        <TouchableOpacity onPress={() => router.back()} className="pr-2">
          <Ionicons name="chevron-back" size={28} color={icon} />
        </TouchableOpacity>
        <View className="flex-1">
          <Text className="text-xl font-bold text-primary dark:text-white">Candidatures</Text>
          {title ? (
            <Text className="text-xs text-gray-500 dark:text-neutral-400" numberOfLines={1}>
              {title}
            </Text>
          ) : null}
        </View>
      </View>

      {isFirstLoad ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.secondary.DEFAULT} />
        </View>
      ) : errorApplications && applications.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8">
          <Text className="text-sm text-gray-500 dark:text-neutral-400 text-center">
            Impossible de récupérer les candidatures. Réessayez plus tard.
          </Text>
          <TouchableOpacity
            onPress={() => void mutateApplications()}
            activeOpacity={0.8}
            className="mt-6 px-8 py-3 rounded-lg bg-secondary"
          >
            <Text className="text-base font-semibold text-white">Réessayer</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={applications}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => <ApplicationItem application={item} />}
          refreshControl={
            <RefreshControl
              refreshing={isLoadingApplications}
              onRefresh={() => void mutateApplications()}
              tintColor={colors.secondary.DEFAULT}
            />
          }
          contentContainerClassName="flex-grow"
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center px-8 pt-20">
              <Text className="text-sm text-gray-500 dark:text-neutral-400 text-center">
                Aucune candidature pour cette offre pour le moment.
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}
