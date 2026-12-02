import { useLocalSearchParams } from 'expo-router';
import { Placeholder, Screen } from '@/ui';

/** Canlı takip haritası */
export default function Track() {
  const { loadId } = useLocalSearchParams<{ loadId: string }>();
  return (
    <Screen>
      <Placeholder
        title={`Yük #${loadId} canlı takip`}
        note="Canlı takip API'si 'sam' branch'inde; main'e merge edilince react-native-maps ile aracın son konumu ve STOMP /user/queue/tracking akışı burada gösterilecek."
        endpoints={['GET /loads/{id}/tracking', 'STOMP /user/queue/tracking']}
      />
    </Screen>
  );
}
