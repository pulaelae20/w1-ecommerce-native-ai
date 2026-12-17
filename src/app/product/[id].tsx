import { router, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { EmptyState } from '@/components/ecommerce/empty-state';
import { Spacing } from '@/constants/theme';
import { useStore } from '@/context/store-context';
import { useTheme } from '@/hooks/use-theme';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const productId = Array.isArray(id) ? id[0] : id;

  const { getProductById, getCartQuantity, addToCart } = useStore();
  const theme = useTheme();

  const product = productId ? getProductById(productId) : undefined;
  const inCartQty = product ? getCartQuantity(product.id) : 0;
  const remainingStock = product ? Math.max(0, product.stock - inCartQty) : 0;

  const [quantity, setQuantity] = useState(1);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    setQuantity(1);
    setFeedback(null);
  }, [productId]);

  if (!product) {
    return (
      <View style={[styles.fallbackContainer, { backgroundColor: theme.background }]}>
        <EmptyState
          icon={{ ios: 'exclamationmark.triangle', android: 'inventory_2', web: 'inventory_2' }}
          title="Product not found"
          message="This item may have been removed or the link is invalid."
          actionLabel="Back to Shop"
          onAction={() => router.replace('/')}
        />
      </View>
    );
  }

  const safeQuantity =
    remainingStock <= 0 ? 1 : Math.min(Math.max(1, quantity), remainingStock);
  const canAdd = product.stock > 0 && remainingStock > 0;

  const handleAddToCart = () => {
    const result = addToCart(product.id, safeQuantity);
    setFeedback({ ok: result.ok, text: result.message });
    if (result.ok) {
      setQuantity(1);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}>
      <View style={[styles.hero, { backgroundColor: `${product.accentColor}1A` }]}>
        <SymbolView name={product.icon} size={64} tintColor={product.accentColor} />
      </View>

      <View style={styles.metaRow}>
        <View style={[styles.categoryBadge, { backgroundColor: theme.backgroundElement }]}>
          <Text style={[styles.categoryText, { color: theme.text }]}>{product.category}</Text>
        </View>
        <View style={styles.ratingRow}>
          <SymbolView
            name={{ ios: 'star.fill', android: 'star', web: 'star' }}
            size={16}
            tintColor="#F59E0B"
          />
          <Text style={[styles.ratingText, { color: theme.text }]}>
            {product.rating.toFixed(1)} rating
          </Text>
        </View>
      </View>

      <Text style={[styles.title, { color: theme.text }]}>{product.name}</Text>
      <Text style={[styles.price, { color: theme.text }]}>${product.price.toFixed(2)}</Text>

      <Text
        style={[
          styles.stockText,
          {
            color:
              product.stock <= 0 ? '#EF4444' : product.stock <= 3 ? '#D97706' : '#059669',
          },
        ]}>
        {product.stock <= 0
          ? 'Currently out of stock'
          : `${product.stock} available in stock${inCartQty > 0 ? ` (${inCartQty} already in cart)` : ''}`}
      </Text>

      <Text style={[styles.description, { color: theme.textSecondary }]}>
        {product.description}
      </Text>

      {product.highlights.length > 0 ? (
        <View style={styles.tagsWrap}>
          {product.highlights.map((tag) => (
            <View
              key={tag}
              style={[styles.tagChip, { backgroundColor: theme.backgroundElement }]}>
              <Text style={[styles.tagText, { color: theme.textSecondary }]}>#{tag}</Text>
            </View>
          ))}
        </View>
      ) : null}

      <View
        style={[
          styles.purchaseCard,
          {
            backgroundColor: theme.backgroundElement,
            borderColor: theme.backgroundSelected,
          },
        ]}>
        <View style={styles.qtyRow}>
          <Text style={[styles.qtyLabel, { color: theme.text }]}>Quantity</Text>
          <View style={styles.stepper}>
            <Pressable
              disabled={!canAdd || safeQuantity <= 1}
              onPress={() => setQuantity((q) => Math.max(1, q - 1))}
              style={({ pressed }) => [
                styles.stepBtn,
                { backgroundColor: theme.background, borderColor: theme.backgroundSelected },
                (!canAdd || safeQuantity <= 1) && styles.disabledBtn,
                pressed && styles.pressed,
              ]}>
              <SymbolView
                name={{ ios: 'minus', android: 'remove', web: 'remove' }}
                size={16}
                tintColor={theme.text}
              />
            </Pressable>

            <Text style={[styles.qtyValue, { color: theme.text }]}>
              {canAdd ? safeQuantity : 0}
            </Text>

            <Pressable
              disabled={!canAdd || safeQuantity >= remainingStock}
              onPress={() => setQuantity((q) => Math.min(remainingStock, q + 1))}
              style={({ pressed }) => [
                styles.stepBtn,
                { backgroundColor: theme.background, borderColor: theme.backgroundSelected },
                (!canAdd || safeQuantity >= remainingStock) && styles.disabledBtn,
                pressed && styles.pressed,
              ]}>
              <SymbolView
                name={{ ios: 'plus', android: 'add', web: 'add' }}
                size={16}
                tintColor={theme.text}
              />
            </Pressable>
          </View>
        </View>

        <Pressable
          disabled={!canAdd}
          onPress={handleAddToCart}
          style={({ pressed }) => [
            styles.addButton,
            { backgroundColor: canAdd ? '#4F46E5' : theme.backgroundSelected },
            pressed && canAdd && styles.pressed,
          ]}>
          <SymbolView
            name={{ ios: 'cart.badge.plus', android: 'shopping_cart', web: 'shopping_cart' }}
            size={20}
            tintColor={canAdd ? '#FFFFFF' : theme.textSecondary}
          />
          <Text
            style={[
              styles.addButtonText,
              { color: canAdd ? '#FFFFFF' : theme.textSecondary },
            ]}>
            {product.stock <= 0
              ? 'Out of Stock'
              : remainingStock <= 0
                ? 'Max Stock in Cart'
                : `Add to Cart · $${(product.price * safeQuantity).toFixed(2)}`}
          </Text>
        </Pressable>

        {feedback ? (
          <View
            style={[
              styles.feedbackBox,
              { backgroundColor: feedback.ok ? '#ECFDF5' : '#FEF2F2' },
            ]}>
            <Text
              style={[
                styles.feedbackText,
                { color: feedback.ok ? '#065F46' : '#991B1B' },
              ]}>
              {feedback.text}
            </Text>
            {feedback.ok ? (
              <Pressable onPress={() => router.push('/cart')}>
                <Text style={styles.goCartText}>Go to Cart</Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  fallbackContainer: {
    flex: 1,
    padding: Spacing.three,
    justifyContent: 'center',
  },
  content: {
    padding: Spacing.three,
    gap: Spacing.three,
    paddingBottom: Spacing.five,
    maxWidth: 680,
    width: '100%',
    alignSelf: 'center',
  },
  hero: {
    height: 180,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '600',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
  },
  price: {
    fontSize: 28,
    fontWeight: '800',
  },
  stockText: {
    fontSize: 13,
    fontWeight: '700',
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '600',
  },
  purchaseCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: Spacing.three,
    gap: Spacing.three,
    marginTop: Spacing.one,
  },
  qtyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  qtyLabel: {
    fontSize: 15,
    fontWeight: '700',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledBtn: {
    opacity: 0.4,
  },
  qtyValue: {
    fontSize: 16,
    fontWeight: '700',
    minWidth: 24,
    textAlign: 'center',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingVertical: 14,
    borderRadius: 14,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  feedbackBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    padding: 10,
    borderRadius: 10,
  },
  feedbackText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
  },
  goCartText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#4F46E5',
  },
  pressed: {
    opacity: 0.75,
  },
});
