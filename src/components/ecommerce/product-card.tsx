import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Product } from '@/types/ecommerce';

interface ProductCardProps {
  product: Product;
  inCartQty: number;
  onPress: () => void;
  onAddToCart: () => void;
}

export function ProductCard({ product, inCartQty, onPress, onAddToCart }: ProductCardProps) {
  const theme = useTheme();
  const isOutOfStock = product.stock <= 0;
  const reachedMax = !isOutOfStock && inCartQty >= product.stock;
  const canAdd = !isOutOfStock && !reachedMax;

  const stockLabel = isOutOfStock
    ? 'Out of stock'
    : product.stock <= 3
      ? `Only ${product.stock} left`
      : `${product.stock} in stock`;

  const stockColor = isOutOfStock ? '#EF4444' : product.stock <= 3 ? '#D97706' : '#059669';

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected },
        pressed && styles.pressed,
      ]}>
      <View style={styles.row}>
        <View style={[styles.iconBox, { backgroundColor: `${product.accentColor}1A` }]}>
          <SymbolView
            name={product.icon}
            size={28}
            tintColor={product.accentColor}
          />
        </View>

        <View style={styles.info}>
          <View style={styles.topLine}>
            <Text style={[styles.category, { color: theme.textSecondary }]} numberOfLines={1}>
              {product.category}
            </Text>
            <View style={styles.ratingBadge}>
              <SymbolView
                name={{ ios: 'star.fill', android: 'star', web: 'star' }}
                size={12}
                tintColor="#F59E0B"
              />
              <Text style={[styles.ratingText, { color: theme.textSecondary }]}>
                {product.rating.toFixed(1)}
              </Text>
            </View>
          </View>

          <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
            {product.name}
          </Text>

          <Text style={[styles.description, { color: theme.textSecondary }]} numberOfLines={2}>
            {product.description}
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <View>
          <Text style={[styles.price, { color: theme.text }]}>${product.price.toFixed(2)}</Text>
          <Text style={[styles.stock, { color: stockColor }]}>
            {stockLabel}
            {inCartQty > 0 ? ` · ${inCartQty} in cart` : ''}
          </Text>
        </View>

        <View style={styles.actions}>
          <Pressable
            onPress={onPress}
            style={({ pressed }) => [
              styles.secondaryBtn,
              { borderColor: theme.backgroundSelected },
              pressed && styles.pressed,
            ]}>
            <Text style={[styles.secondaryBtnText, { color: theme.text }]}>Details</Text>
          </Pressable>

          <Pressable
            disabled={!canAdd}
            onPress={onAddToCart}
            style={({ pressed }) => [
              styles.primaryBtn,
              { backgroundColor: canAdd ? '#4F46E5' : theme.backgroundSelected },
              pressed && canAdd && styles.pressed,
            ]}>
            <Text
              style={[
                styles.primaryBtnText,
                { color: canAdd ? '#FFFFFF' : theme.textSecondary },
              ]}>
              {isOutOfStock ? 'Sold Out' : reachedMax ? 'Max' : '+ Add'}
            </Text>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  pressed: {
    opacity: 0.78,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.three,
    alignItems: 'flex-start',
  },
  iconBox: {
    width: 60,
    height: 60,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    gap: 4,
  },
  topLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  category: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '600',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.two,
  },
  price: {
    fontSize: 18,
    fontWeight: '700',
  },
  stock: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  secondaryBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  primaryBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  primaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
