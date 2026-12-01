import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { categories } from '@/data/categories';

export default function CategoryScreen() {
  const router = useRouter();

  // The [id] in the file name becomes the "id" param
  const { id } = useLocalSearchParams<{ id: string }>();

  // find returns one matching category, or undefined if the id is unknown
  const category = categories.find((item) => item.id === id);

  // If someone opened a bad link directly there is no screen to go back to
  const goHome = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      {category ? (
        <View style={styles.content}>
          <Text style={styles.label}>Category ID: {category.id}</Text>
          <Text style={styles.title}>{category.name}</Text>
          <View style={styles.placeholderCard}>
            <Text style={styles.placeholderText}>
              Products for {category.name} are coming next.
            </Text>
          </View>
        </View>
      ) : (
        <View style={styles.centered}>
          <Text style={styles.notFoundEmoji}>🔎</Text>
          <Text style={styles.notFoundTitle}>Category not found</Text>
          <Text style={styles.notFoundText}>
            We could not find a category with ID "{id ?? 'unknown'}".
          </Text>
          <Pressable
            style={styles.backButton}
            onPress={goHome}
            accessibilityRole="button"
          >
            <Text style={styles.backButtonText}>Back to Home</Text>
          </Pressable>
        </View>
      )}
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
  },
  label: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1E1B4B',
    marginTop: 4,
  },
  placeholderCard: {
    marginTop: 20,
    padding: 18,
    borderRadius: 14,
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  placeholderText: {
    fontSize: 15,
    color: '#3730A3',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  notFoundEmoji: {
    fontSize: 44,
  },
  notFoundTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#B91C1C',
    marginTop: 10,
  },
  notFoundText: {
    fontSize: 14,
    color: '#475569',
    textAlign: 'center',
    marginTop: 6,
  },
  backButton: {
    marginTop: 20,
    backgroundColor: '#4338CA',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
});
