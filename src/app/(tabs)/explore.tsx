import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type InfoItem = {
  id: string;
  title: string;
  body: string;
};

const infoItems: InfoItem[] = [
  {
    id: 'pickup',
    title: 'Pick up between classes',
    body: 'CampusStore is a browsing app for things students actually need on campus: pens, notebooks, late night snacks, bottles and room stuff.',
  },
  {
    id: 'browse',
    title: 'Browse by category',
    body: 'Start from the Home tab, pick a category and see only the items that belong to it.',
  },
  {
    id: 'cart',
    title: 'Cart is coming later',
    body: 'This version is only for browsing. The ADD button just tells you the cart is coming soon.',
  },
];

export default function ExploreScreen() {
  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>About CampusStore</Text>
        <Text style={styles.subtitle}>Your hostel-to-classroom essentials, all in one place.</Text>

        {infoItems.map((item) => (
          <View key={item.id} style={styles.card}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardBody}>{item.body}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    padding: 20,
    paddingBottom: 120,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1E1B4B',
  },
  subtitle: {
    fontSize: 15,
    color: '#475569',
    marginTop: 6,
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E1B4B',
  },
  cardBody: {
    fontSize: 14,
    lineHeight: 20,
    color: '#475569',
    marginTop: 6,
  },
});
