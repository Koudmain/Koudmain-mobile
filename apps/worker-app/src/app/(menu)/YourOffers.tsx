import { Pressable, Text, useColorScheme, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { LIST_FAV } from '@/constants/fakeData';
import OffersList from '@/components/offer/OffersList';
import { colors } from '@/constants/theme';

export default function YourOffers() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const isDark = colorScheme === 'dark';

  return (
    <View className="bg-white dark:bg-primary bg-surface flex-1">
      <View className="flex-row mb-4">
        <Pressable
          onPress={() => router.back()}
          className="w-10 h-10 items-center justify-center rounded-full"
        >
          <Feather
            name="arrow-left"
            size={28}
            color={isDark ? colors.primary.content : colors.primary.DEFAULT}
          />
        </Pressable>
        <Text className="dark:text-primary-content text-4xl font-bold px-6">Vos Favoris</Text>
      </View>

      <OffersList offers={LIST_FAV} />
    </View>
  );
}
