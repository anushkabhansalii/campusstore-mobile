import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CategoryCard from '@/components/CategoryCard';
import { toCategory, type Category } from '@/types/category';
import { SUPABASE_NOT_CONFIGURED, supabase } from '../../../utils/supabase';

export default function HomeScreen() {
  const router = useRouter();

  // Categories come from Supabase, not from a local array
  const [categoryList, setCategoryList] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // Bumped by "Try again" so the effect below runs one more time
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    // Set to false in cleanup so a late response cannot update an unmounted screen
    let active = true;

    async function loadCategories() {
      setLoading(true);
      setError('');

      if (!supabase) {
        setError(SUPABASE_NOT_CONFIGURED);
        setLoading(false);
        return;
      }

      const { data, error: requestError } = await supabase
        .from('category')
        .select('id,name,image')
        .order('id', { ascending: true });

      if (!active) return;

      if (requestError) {
        setError(requestError.message || 'Could not load categories.');
        setCategoryList([]);
      } else {
        // Database ids are numbers; routes need strings
        setCategoryList((data ?? []).map(toCategory));
      }
      setLoading(false);
    }

    loadCategories();

    return () => {
      active = false;
    };
  }, [reloadCount]);

  // Controlled search input: the text always comes from this state
  const [searchQuery, setSearchQuery] = useState('');

  const clearSearch = () => {
    setSearchQuery('');
  };

  const handleCategoryPress = (category: Category) => {
    // Navigation happens only when the user taps, so push lives inside the press callback
    router.push({
      pathname: '/category/[id]',
      params: { id: category.id },
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.topRow}>
          <View style={styles.brandBlock}>
            <Text style={styles.brand}>CAMPUSSTORE</Text>
            <Text style={styles.tagline}>Ready for your next class</Text>
          </View>

          <View style={styles.badge}>
            <Text style={styles.badgeText}>🎒</Text>
          </View>
        </View>

        <View style={styles.locationRow}>
          <Text style={styles.locationIcon}>📍</Text>
          <View style={styles.locationDetails}>
            <Text style={styles.locationLabel}>Delivering to</Text>
            <Text style={styles.locationText}>Hostel Block C, Main Campus</Text>
          </View>
        </View>
      </View>

      {/* SEARCH */}
      <View style={styles.searchSection}>
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search notebooks, snacks, bottles..."
            placeholderTextColor="#94A3B8"
            accessibilityLabel="Search campus items"
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
          />

          {searchQuery.length > 0 && (
            <Pressable
              onPress={clearSearch}
              style={styles.clearButton}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
            >
              <Text style={styles.clearText}>✕</Text>
            </Pressable>
          )}
        </View>

        {searchQuery.trim().length > 0 && (
          <Text style={styles.searchPreview}>Searching for: {searchQuery.trim()}</Text>
        )}
      </View>

      {/* MAIN CONTENT */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.categorySection}>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <Text style={styles.sectionIntro}>
            Stationery for lectures, snacks for late night study sessions, bottles for the
            walk across campus and little things that make your hostel room feel like home.
          </Text>

          {loading ? (
            <View style={styles.statusBox}>
              <ActivityIndicator size="large" color="#4338CA" />
              <Text style={styles.statusText}>Loading categories...</Text>
            </View>
          ) : error ? (
            <View style={[styles.statusBox, styles.errorBox]}>
              <Text style={styles.errorTitle}>Could not load categories</Text>
              <Text style={styles.statusText}>{error}</Text>
              {/* Retrying cannot fix a missing .env, so only offer it for request failures */}
              {supabase && (
                <Pressable
                  style={styles.retryButton}
                  onPress={() => setReloadCount((count) => count + 1)}
                  accessibilityRole="button"
                  accessibilityLabel="Try loading categories again"
                >
                  <Text style={styles.retryText}>Try again</Text>
                </Pressable>
              )}
            </View>
          ) : categoryList.length === 0 ? (
            <View style={styles.statusBox}>
              <Text style={styles.emptyTitle}>No categories yet</Text>
              <Text style={styles.statusText}>
                The campus store has not added any categories. Check back soon.
              </Text>
            </View>
          ) : (
            <View style={styles.categoryGrid}>
              {categoryList.map((category) => (
                <View key={category.id} style={styles.categoryCell}>
                  <CategoryCard category={category} onPress={handleCategoryPress} />
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  // HEADER
  header: {
    backgroundColor: '#4338CA',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 22,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandBlock: {
    flex: 1,
  },
  brand: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: '#C7D2FE',
  },
  tagline: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 4,
  },
  badge: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#FDE68A',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  badgeText: {
    fontSize: 22,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  locationIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  locationDetails: {
    flex: 1,
  },
  locationLabel: {
    fontSize: 12,
    color: '#C7D2FE',
  },
  locationText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 2,
  },

  // SEARCH
  searchSection: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 4,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 50,
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#0F172A',
    paddingVertical: 0,
  },
  clearButton: {
    padding: 8,
    marginLeft: 4,
  },
  clearText: {
    fontSize: 16,
    color: '#64748B',
  },
  searchPreview: {
    fontSize: 14,
    color: '#4338CA',
    fontWeight: '600',
    marginTop: 10,
  },

  // CONTENT
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  categorySection: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: '#1E1B4B',
  },
  sectionIntro: {
    fontSize: 14,
    lineHeight: 21,
    color: '#475569',
    marginTop: 8,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 18,
    marginHorizontal: -6,
    rowGap: 18,
  },
  categoryCell: {
    width: '33.333%',
    paddingHorizontal: 6,
  },

  // LOADING / ERROR / EMPTY
  statusBox: {
    marginTop: 18,
    padding: 20,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  statusText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#475569',
    textAlign: 'center',
    marginTop: 8,
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#B91C1C',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1E1B4B',
  },
  retryButton: {
    marginTop: 14,
    backgroundColor: '#4338CA',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});
