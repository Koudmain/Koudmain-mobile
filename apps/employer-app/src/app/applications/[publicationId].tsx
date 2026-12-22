import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  AppState,
  RefreshControl,
  SectionList,
  TouchableOpacity,
  View,
} from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Button, Text } from '@koudmain/ui/gluestack';
import { useSession } from '@koudmain/ui/context/SessionContext';
import { chatService } from '@/api/chat.api';
import SectionHeader from '@/components/messaging/SectionsHeader';
import { colors } from '@/constants/theme';
import { useThemeColors } from '@/hooks/useThemeColors';
import { useGetPublicationApplications } from '@/hooks/useGetPublicationApplications';
import { useUpdateApplicationStatus } from '@/hooks/useUpdateApplicationStatus';
import {
  ApplicationDecision,
  ApplicationStatus,
  IPublicationApplication,
} from '@/types/application';

const STATUS_LABELS: Record<ApplicationStatus, string> = {
  Pending: 'En attente',
  Accepted: 'Candidature acceptée',
  Rejected: 'Candidature refusée',
};

const STATUS_CLASSES: Record<ApplicationStatus, string> = {
  Pending: 'bg-neutral-200 dark:bg-primary-hover',
  Accepted: 'bg-green-100 dark:bg-green-900',
  Rejected: 'bg-red-100 dark:bg-red-900',
};

interface ApplicationItemProps {
  application: IPublicationApplication;
  isUpdating: boolean;
  onDecide: (applicationId: number, status: ApplicationDecision) => void;
}

function ApplicationItem({ application, isUpdating, onDecide }: ApplicationItemProps) {
  const { user } = application.workerProfile;

  const { session } = useSession();
  const { icon } = useThemeColors();
  const [isOpeningChat, setIsOpeningChat] = useState(false);

  const openConversation = async () => {
    if (!session) return;
    setIsOpeningChat(true);
    try {
      const conversation = await chatService.findOrCreateConversation(session, {
        publicationId: application.publicationId,
        workerId: application.workerId,
        companyId: application.publication.companyId,
      });
      router.push(`/chat/${conversation.id}`);
    } catch (err) {
      console.error("Erreur lors de l'ouverture de la conversation:", err);
      Alert.alert('Erreur', "La conversation n'a pas pu être ouverte. Réessayez plus tard.");
    } finally {
      setIsOpeningChat(false);
    }
  };

  const buttonClassName = isUpdating ? 'flex-1 opacity-60' : 'flex-1';

  const confirmDecision = (status: ApplicationDecision) => {
    const action = status === 'Accepted' ? 'Accepter' : 'Refuser';
    Alert.alert(
      `${action} la candidature`,
      `${action} la candidature de ${user.first_name} ${user.last_name} ? Cette réponse est définitive.`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: action,
          style: status === 'Rejected' ? 'destructive' : 'default',
          onPress: () => onDecide(application.id, status),
        },
      ],
    );
  };

  return (
    <View className="px-6 py-4 border-b border-neutral-200 dark:border-primary-hover">
      <View className="flex-row items-center">
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => router.push(`/worker/${application.workerProfile.id}`)}
          className="flex-1 flex-row items-center"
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
        <TouchableOpacity
          onPress={() => void openConversation()}
          disabled={isOpeningChat}
          accessibilityRole="button"
          accessibilityLabel={`Ouvrir la conversation avec ${user.first_name} ${user.last_name}`}
          hitSlop={12}
          className={isOpeningChat ? 'pl-3 opacity-60' : 'pl-3'}
        >
          <Ionicons name="chatbubble-ellipses-outline" size={24} color={icon} />
        </TouchableOpacity>
      </View>
      {application.status === 'Pending' && (
        <View className="flex-row gap-3 mt-3">
          <Button
            label="Refuser"
            variant="secondary"
            className={buttonClassName}
            disabled={isUpdating}
            onPress={() => confirmDecision('Rejected')}
          />
          <Button
            label="Accepter"
            className={buttonClassName}
            disabled={isUpdating}
            onPress={() => confirmDecision('Accepted')}
          />
        </View>
      )}
    </View>
  );
}

export default function PublicationApplications() {
  const { publicationId, title: titleParam } = useLocalSearchParams<{
    publicationId: string;
    title?: string;
  }>();
  const { icon } = useThemeColors();
  const { mutateApplications, applications, isLoadingApplications, errorApplications } =
    useGetPublicationApplications(Number(publicationId));
  // Opened from a notification, the screen only receives the publication id.
  const title = titleParam ?? applications[0]?.publication.title;
  const { updateStatus, isUpdating } = useUpdateApplicationStatus(mutateApplications);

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

  const sections = [
    {
      title: 'En attente',
      icon: 'clock-outline',
      data: applications.filter((a) => a.status === 'Pending'),
    },
    {
      title: 'Traitées',
      icon: 'check-all',
      data: applications.filter((a) => a.status !== 'Pending'),
    },
  ].filter((section) => section.data.length > 0);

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
        <SectionList
          sections={sections}
          keyExtractor={(item) => String(item.id)}
          stickySectionHeadersEnabled={false}
          renderSectionHeader={({ section }) => (
            <SectionHeader title={section.title} icon={section.icon} />
          )}
          renderItem={({ item }) => (
            <ApplicationItem
              application={item}
              isUpdating={isUpdating}
              onDecide={(id, status) => void updateStatus(id, status)}
            />
          )}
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
