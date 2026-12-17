import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { CategoryChips } from '@/components/ecommerce/category-chips';
import { EmptyState } from '@/components/ecommerce/empty-state';
import { ProductCard } from '@/components/ecommerce/product-card';
import { Spacing } from '@/constants/theme';
import { useStore } from '@/context/store-context';
import { useTheme } from '@/hooks/use-theme';

export default function CatalogScreen() {
  const { products, categories, addToCart, getCartQuantity } = useStore();
  const theme = useTheme();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [feedback, setFeedback] = useState<string | null>(null);

  const activeCategory = categories.includes(selectedCategory) ? selectedCategory : 'All';

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory = activeCategory === 'All' || product.category === activeCategory;
      if (!matchesCategory) return false;
      if (!q) return true;

      return (
        product.name.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        product.highlights.some((h) => h.toLowerCase().includes(q))
      );
    });
  }, [products, activeCategory, searchQuery]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
  };

  const handleQuickAdd = (productId: string) => {
    const result = addToCart(productId, 1);
    setFeedback(result.message);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.controls}>
        <View
          style={[
            styles.searchBar,
            {
              backgroundColor: theme.backgroundElement,
              borderColor: theme.backgroundSelected,
            },
          ]}>
          <SymbolView
            name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
            size={18}
            tintColor={theme.textSecondary}
          />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search products, categories, features..."
            placeholderTextColor={theme.textSecondary}
            returnKeyType="search"
            style={[styles.searchInput, { color: theme.text }]}
          />
          {searchQuery.length > 0 ? (
            <Pressable
              accessibilityLabel="Clear search"
              onPress={() => setSearchQuery('')}
              hitSlop={8}>
              <SymbolView
                name={{ ios: 'xmark.circle.fill', android: 'close', web: 'close' }}
                size={18}
                tintColor={theme.textSecondary}
              />
            </Pressable>
          ) : null}
        </View>

        <CategoryChips
          categories={categories}
          selected={activeCategory}
          onSelect={setSelectedCategory}
        />

        {feedback ? (
          <View
            style={[
              styles.banner,
              { backgroundColor: '#EEF2FF', borderColor: '#C7D2FE' },
            ]}>
            <Text style={styles.bannerText} numberOfLines={2}>
              {feedback}
            </Text>
            <Pressable onPress={() => router.push('/cart')} hitSlop={8}>
              <Text style={styles.bannerLink}>View Cart</Text>
            </Pressable>
          </View>
        ) : null}
      </View>

      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <Text style={[styles.resultCount, { color: theme.textSecondary }]}>
            Showing {filteredProducts.length} of {products.length} items
          </Text>
        }
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            inCartQty={getCartQuantity(item.id)}
            onPress={() =>
              router.push({
                pathname: '/product/[id]',
                params: { id: item.id },
              })
            }
            onAddToCart={() => handleQuickAdd(item.id)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
            title="No matching products"
            message="Try clearing your search query or switching back to All categories."
            actionLabel="Reset Filters"
            onAction={handleResetFilters}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  controls: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
    gap: Spacing.two,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 0,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  bannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: '#3730A3',
  },
  bannerLink: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4F46E5',
  },
  listContent: {
    padding: Spacing.three,
    gap: Spacing.three,
    paddingBottom: Spacing.five,
  },
  resultCount: {
    fontSize: 12,
    fontWeight: '600',
  },
});
