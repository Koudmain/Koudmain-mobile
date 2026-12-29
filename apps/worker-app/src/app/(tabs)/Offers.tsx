import { Text, View } from 'react-native';

import { LIST_PUBLI } from '@/constants/fakeData';
import OffersList from '@/components/offer/OffersList';

export default function Offers() {
  return (
    <View className="bg-white dark:bg-primary flex-1">
      <Text className="dark:text-white text-4xl font-bold mb-4 px-6">Offre d&apos;Emploi</Text>

      <OffersList offers={LIST_PUBLI} searchPlaceholder="Rechercher une offre..." inTabs />
    </View>
  );
}
