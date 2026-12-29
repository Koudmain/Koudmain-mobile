import { PermissionsAndroid, Platform } from 'react-native';
import { isRunningInExpoGo } from 'expo';
import * as SecureStore from 'expo-secure-store';
import type { RemoteMessage } from '@react-native-firebase/messaging';
import { registerDeviceToken } from '@koudmain/ui/api/deviceToken.api';
import { useUnreadApplicationsStore } from '@/store/useUnreadApplicationsStore';

// The backend sends data values as strings, e.g. { publicationId: "5" }.
const getPublicationId = (message: RemoteMessage | null): number | null => {
  const publicationId = Number(message?.data?.publicationId);
  return Number.isInteger(publicationId) && publicationId > 0 ? publicationId : null;
};

// Firebase can deliver the same tap twice: as an event, then as the initial notification of the next sign-in.
let lastOpenedMessageId: string | undefined;

const isAlreadyOpened = (message: RemoteMessage): boolean => {
  const isSameTap = !!message.messageId && message.messageId === lastOpenedMessageId;
  lastOpenedMessageId = message.messageId ?? lastOpenedMessageId;
  return isSameTap;
};

// Expo Go does not ship the native Firebase module: importing it there would crash the app.
const isPushSupported = () => Platform.OS !== 'web' && !isRunningInExpoGo();

const loadFirebase = (): typeof import('@react-native-firebase/messaging') =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('@react-native-firebase/messaging');

let pendingInvalidation: Promise<void> = Promise.resolve();

// Stops the notifications from the device itself once signed out: the backend may still know its token
// when the session expired or when the sign-out happened offline. Android needs the network for this:
// offline, it is done at the next start of the app while signed out.
export const invalidateDevice = async (): Promise<void> => {
  if (!isPushSupported()) return;

  try {
    const firebase = loadFirebase();
    const messaging = firebase.getMessaging();
    // Not awaited, so that a slow network never delays the sign-out.
    pendingInvalidation = (
      Platform.OS === 'ios'
        ? firebase.unregisterDeviceForRemoteMessages(messaging)
        : firebase.deleteToken(messaging)
    ).catch((err) => console.error("Erreur lors de l'invalidation du token push:", err));
  } catch (err) {
    console.error('Notifications push indisponibles:', err);
  }
};

// Starts the push notifications of the signed-in employer and returns the function stopping them.
export const startPushNotifications = (
  onPublicationOpened: (publicationId: number) => void,
): (() => void) => {
  if (!isPushSupported()) return () => {};

  try {
    const firebase = loadFirebase();
    const messaging = firebase.getMessaging();

    const openPublication = (message: RemoteMessage | null) => {
      const publicationId = getPublicationId(message);
      if (message && publicationId !== null && !isAlreadyOpened(message)) {
        onPublicationOpened(publicationId);
      }
    };

    const registerDevice = async () => {
      try {
        await pendingInvalidation;
        if (Platform.OS === 'ios' && !firebase.isDeviceRegisteredForRemoteMessages(messaging)) {
          // A slow APNs answer must not prevent the registration: the token may already be known.
          await firebase
            .registerDeviceForRemoteMessages(messaging)
            .catch((err) => console.error("Erreur lors de l'inscription APNs:", err));
        }
        // On iOS the backend talks to APNs directly, so it needs the APNs token and not the FCM one.
        const token =
          Platform.OS === 'ios'
            ? await firebase.getAPNSToken(messaging)
            : await firebase.getToken(messaging);
        const accessToken = await SecureStore.getItemAsync('session');
        // A missing APNs token is retried by onTokenRefresh, called once iOS has delivered it.
        if (token && accessToken) await registerDeviceToken(token, accessToken);
      } catch (err) {
        console.error("Erreur lors de l'enregistrement du token push:", err);
      }
    };

    const askPermissionAndRegister = async () => {
      try {
        if (Platform.OS === 'ios') {
          await firebase.requestPermission(messaging);
        } else if (Number(Platform.Version) >= 33) {
          await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
        }
      } catch (err) {
        console.error('Erreur lors de la demande de permission de notification:', err);
      }
      // Registered even when refused: the employer can allow notifications later in the settings.
      await registerDevice();
    };

    void askPermissionAndRegister();
    firebase
      .getInitialNotification(messaging)
      .then(openPublication)
      .catch((err) => console.error("Erreur lors de l'ouverture de la notification:", err));

    const unsubscribes = [
      firebase.onTokenRefresh(messaging, () => void registerDevice()),
      firebase.onNotificationOpenedApp(messaging, openPublication),
      firebase.onMessage(messaging, (message) => {
        const publicationId = getPublicationId(message);
        if (publicationId !== null) {
          void useUnreadApplicationsStore.getState().refreshUnreadCounts([publicationId]);
        }
      }),
    ];
    return () => unsubscribes.forEach((unsubscribe) => unsubscribe());
  } catch (err) {
    // An older development build, made without the native Firebase module, must still start.
    console.error('Notifications push indisponibles:', err);
    return () => {};
  }
};
