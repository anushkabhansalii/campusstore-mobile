import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ProductCard from '@/components/ProductCard';
import { toCategory, type Category } from '@/types/category';
import { toProduct, type Product } from '@/types/product';
import { SUPABASE_NOT_CONFIGURED, supabase } from '../../../utils/supabase';

// One cell of the two-column grid. product is null only for the layout spacer.
type GridItem = { key: string; product: Product | null };

type LoadResult = {
  key: string;
  category: Category | null;
  products: Product[];
  error: string;
};

export default function CategoryScreen() {
  const router = useRouter();

  // The [id] in the file name becomes the "id" param (always a string)
  const { id } = useLocalSearchParams<{ id: string }>();

  const [reloadCount, setReloadCount] = useState(0);
  // Every result remembers which route id + retry it was loaded for
  const [result, setResult] = useState<LoadResult | null>(null);

  // While the latest result belongs to a different id (or an older retry) we are loading.
  // This also hides the previous category's data the moment the route id changes.
  const requestKey = `${id}|${reloadCount}`;
  const isCurrent = result?.key === requestKey;
  const loading = !isCurrent;
  const category = isCurrent ? result.category : null;
  const categoryProducts = isCurrent ? result.products : [];
  const error = isCurrent ? result.error : '';

  useEffect(() => {
    let active = true;
    const key = `${id}|${reloadCount}`;

    async function loadCategory() {
      if (!supabase) {
        setResult({ key, category: null, products: [], error: SUPABASE_NOT_CONFIGURED });
        return;
      }

      // Database ids are whole numbers. Anything else cannot exist, so skip the request.
      if (!id || !/^\d+$/.test(id)) {
        setResult({ key, category: null, products: [], error: '' });
        return;
      }

      // The two queries do not depend on each other, so run them at the same time
      const [categoryResult, productResult] = await Promise.all([
        supabase.from('category').select('id,name,image').eq('id', id).maybeSingle(),
        supabase
          .from('products')
          .select('id,name,image,category_id,quantity,price')
          .eq('category_id', id)
          .order('id', { ascending: true }),
      ]);

      // A newer route id (or unmount) has taken over; ignore this response
      if (!active) return;

      if (categoryResult.error) {
        setResult({ key, category: null, products: [], error: `Category: ${categoryResult.error.message}` });
      } else if (productResult.error) {
        setResult({ key, category: null, products: [], error: `Products: ${productResult.error.message}` });
      } else {
        setResult({
          key,
          category: categoryResult.data ? toCategory(categoryResult.data) : null,
          products: (productResult.data ?? []).map(toProduct),
          error: '',
        });
      }
    }

    loadCategory();

    return () => {
      active = false;
    };
  }, [id, reloadCount]);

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

  // Pad only the UI list: an odd count gets one invisible cell so the last card keeps its width.
  // The spacer is never a product and is not counted in the header.
  const gridItems: GridItem[] = categoryProducts.map((product) => ({
    key: `product-${product.id}`,
    product,
  }));
  if (gridItems.length % 2 !== 0) {
    gridItems.push({ key: 'layout-spacer', product: null });
  }

  // 1) LOADING
  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
        <Stack.Screen options={{ title: 'Category' }} />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#4338CA" />
          <Text style={styles.statusText}>Loading products...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // 2) REQUEST FAILED (different from "not found" and from "no products")
  if (error) {
    return (
      <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
        <Stack.Screen options={{ title: 'Category' }} />
        <View style={styles.centered}>
          <Text style={styles.statusEmoji}>⚠️</Text>
          <Text style={styles.errorTitle}>Could not load this category</Text>
          <Text style={styles.statusText}>{error}</Text>
          {supabase && (
            <Pressable
              style={styles.primaryButton}
              onPress={() => setReloadCount((count) => count + 1)}
              accessibilityRole="button"
              accessibilityLabel="Try loading this category again"
            >
              <Text style={styles.primaryButtonText}>Try again</Text>
            </Pressable>
          )}
          <Pressable style={styles.secondaryButton} onPress={goHome} accessibilityRole="button">
            <Text style={styles.secondaryButtonText}>Back to Home</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // 3) INVALID ID: the category itself does not exist
  if (!category) {
    return (
      <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
        <Stack.Screen options={{ title: 'Category' }} />
        <View style={styles.centered}>
          <Text style={styles.statusEmoji}>🔎</Text>
          <Text style={styles.notFoundTitle}>Category not found</Text>
          <Text style={styles.statusText}>
            There is no CampusStore category with ID {`"${id ?? 'unknown'}"`}. It may have
            been removed or the link is wrong.
          </Text>
          <Pressable style={styles.primaryButton} onPress={goHome} accessibilityRole="button">
            <Text style={styles.primaryButtonText}>Back to Home</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // 4) VALID ID: the catalog (ListEmptyComponent covers a category with zero products)
  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      <FlatList
        data={gridItems}
        keyExtractor={(item) => item.key}
        numColumns={2}
        renderItem={({ item }) => (
          <View style={styles.cell}>
            {item.product && <ProductCard product={item.product} onAdd={handleAdd} />}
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
    flex: 1, // every cell, including the spacer, takes exactly half the row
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

  // LOADING / ERROR / NOT FOUND
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  statusEmoji: {
    fontSize: 44,
  },
  statusText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#475569',
    textAlign: 'center',
    marginTop: 8,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#B45309',
    marginTop: 10,
  },
  notFoundTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#B91C1C',
    marginTop: 10,
  },
  primaryButton: {
    marginTop: 20,
    backgroundColor: '#4338CA',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  secondaryButton: {
    marginTop: 10,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  secondaryButtonText: {
    color: '#4338CA',
    fontWeight: '700',
    fontSize: 15,
  },
});
