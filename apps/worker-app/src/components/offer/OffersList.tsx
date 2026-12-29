import { useMemo, useState } from 'react';
import { ImageSourcePropType, useColorScheme, View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';

import FiltersOffers from '@/components/filters/FiltersOffers';
import { colors } from '@/constants/theme';
import OffreEmploiCard from '@koudmain/ui/components/card/OffreEmploiCard';
import { AppScrollView } from '@koudmain/ui/components/layout/AppScrollView';
import SearchBar from '@koudmain/ui/components/tools/SearchBar';
import { normalizeText } from '@koudmain/ui/utils/text';

export type OfferItem = {
  id: number;
  name: string;
  image_profile: ImageSourcePropType;
  city: string;
  zip: string;
  rate: number;
  number_rate: number;
  wishlist: boolean;
  title: string;
  wage: number;
  date: string;
  begin: string;
  duration: string;
  competence: string[];
  job: string[];
};

type OffersListProps = {
  offers: OfferItem[];
  searchPlaceholder?: string;
  inTabs?: boolean;
};

export default function OffersList({ offers, searchPlaceholder, inTabs = false }: OffersListProps) {
  const [selectedJobs, setSelectedJobs] = useState<string[]>([]);
  const [searchText, setSearchText] = useState('');
  const colorScheme = useColorScheme();

  const isDark = colorScheme === 'dark';

  const cardWrapperStyle = useMemo(
    () => ({
      borderRadius: 24,
      width: '100%' as const,
      marginBottom: 16,
      backgroundColor: isDark ? colors.background.dark : colors.background.light,
      boxShadow: [
        {
          offsetX: 0,
          offsetY: 0,
          blurRadius: 10,
          spreadDistance: 2,
          color: isDark ? colors.shadow.dark : colors.shadow.light,
        },
      ],
    }),
    [isDark],
  );

  const filteredOffers = useMemo(() => {
    const normalizedQuery = normalizeText(searchText.trim());
    const queryTokens = normalizedQuery.length > 0 ? normalizedQuery.split(/\s+/) : [];

    return offers.filter((offre) => {
      const matchesJob =
        selectedJobs.length === 0 ||
        selectedJobs.some((jobId) => Array.isArray(offre.job) && offre.job.includes(jobId));

      if (!matchesJob) return false;
      if (queryTokens.length === 0) return true;

      const searchableText = normalizeText(
        [offre.name, offre.city, offre.zip, ...(offre.competence ?? [])].join(' '),
      );
      return queryTokens.every((token) => searchableText.includes(token));
    });
  }, [offers, searchText, selectedJobs]);

  const offersContent = filteredOffers.map((offre) => (
    <View key={offre.id} style={cardWrapperStyle}>
      <OffreEmploiCard
        id={offre.id}
        name={offre.name}
        imageProfile={offre.image_profile}
        city={offre.city}
        zip={offre.zip}
        rate={offre.rate}
        numberRate={offre.number_rate}
        title={offre.title}
        wage={offre.wage}
        date={offre.date}
        begin={offre.begin}
        duration={offre.duration}
        competence={offre.competence}
        wishlist={offre.wishlist}
      />
    </View>
  ));

  return (
    <>
      <SearchBar value={searchText} placeholder={searchPlaceholder} onChangeText={setSearchText} />

      <FiltersOffers selectedIds={selectedJobs} onChange={setSelectedJobs} />

      {inTabs ? (
        <AppScrollView className="p-6" showsVerticalScrollIndicator={false}>
          {offersContent}
        </AppScrollView>
      ) : (
        <ScrollView className="p-6" showsVerticalScrollIndicator={false}>
          {offersContent}
        </ScrollView>
      )}
    </>
  );
}
