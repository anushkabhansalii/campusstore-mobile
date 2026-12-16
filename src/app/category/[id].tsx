import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ProductCard from '@/components/ProductCard';
import { categories } from '@/data/categories';
import { products, type Product } from '@/data/products';

export default function CategoryScreen() {
  const router = useRouter();

  // The [id] in the file name becomes the "id" param
  const { id } = useLocalSearchParams<{ id: string }>();

  // Assignment 9 checkpoint: still local data, but ids line up with the database ids from Home
  // find -> one category (or undefined). filter -> all products of that category (maybe [])
  const category = categories.find((item) => item.id === id);
  const categoryProducts = products.filter((product) => product.categoryId === id);

  const handleAdd = (product: Product) => {
    Alert.alert(
      'Cart coming soon',
      `${product.name} (₹${product.price}) will go in your cart once the cart is ready.`
    );
  };

  // If someone opened a bad link directly there is no screen to go back to
  const goHome = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  // 1) INVALID ID: the category itself does not exist
  if (!category) {
    return (
      <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
        <Stack.Screen options={{ title: 'Category' }} />
        <View style={styles.notFound}>
          <Text style={styles.notFoundEmoji}>🔎</Text>
          <Text style={styles.notFoundTitle}>Category not found</Text>
          <Text style={styles.notFoundText}>
            There is no CampusStore category with ID "{id ?? 'unknown'}". It may have been
            removed or the link is wrong.
          </Text>
          <Pressable style={styles.backButton} onPress={goHome} accessibilityRole="button">
            <Text style={styles.backButtonText}>Back to Home</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // 2) VALID ID: show the catalog (ListEmptyComponent covers a category with zero products)
  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      <FlatList
        data={categoryProducts}
        keyExtractor={(item) => item.id}
        numColumns={2}
        renderItem={({ item }) => (
          <View style={styles.cell}>
            <ProductCard product={item} onAdd={handleAdd} />
          </View>
        )}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <Text style={styles.headerTitle}>{category.name}</Text>
            <Text style={styles.headerCount}>
              {categoryProducts.length} {categoryProducts.length === 1 ? 'item' : 'items'} on
              campus
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyEmoji}>📦</Text>
            <Text style={styles.emptyTitle}>Nothing here yet</Text>
            <Text style={styles.emptyText}>
              {category.name} is a real category, it just has no items stocked right now.
              Check back after the next restock.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  // LIST
  listContent: {
    paddingHorizontal: 8,
    paddingBottom: 32,
    flexGrow: 1,
  },
  row: {
    marginBottom: 12,
  },
  cell: {
    flex: 1,
    maxWidth: '50%', // a single card in the last row should not stretch to full width
    paddingHorizontal: 6,
  },
  listHeader: {
    paddingHorizontal: 12,
    paddingTop: 18,
    paddingBottom: 14,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1E1B4B',
  },
  headerCount: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 2,
  },

  // VALID BUT EMPTY
  emptyBox: {
    marginTop: 12,
    marginHorizontal: 12,
    padding: 24,
    borderRadius: 16,
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    alignItems: 'center',
  },
  emptyEmoji: {
    fontSize: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#92400E',
    marginTop: 8,
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#78350F',
    textAlign: 'center',
    marginTop: 6,
  },

  // INVALID ID
  notFound: {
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
    lineHeight: 20,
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
