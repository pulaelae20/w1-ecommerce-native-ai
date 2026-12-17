import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { EmptyState } from '@/components/ecommerce/empty-state';
import { Spacing } from '@/constants/theme';
import { useStore } from '@/context/store-context';
import { useTheme } from '@/hooks/use-theme';

export default function CartScreen() {
  const {
    cartDetails,
    cartCount,
    cartSubtotal,
    cartShipping,
    cartTotal,
    updateCartQuantity,
    removeFromCart,
    placeOrder,
  } = useStore();
  const theme = useTheme();

  const [note, setNote] = useState('');
  const [checkoutBanner, setCheckoutBanner] = useState<{
    ok: boolean;
    message: string;
    orderId?: string;
  } | null>(null);

  const handlePlaceOrder = () => {
    const result = placeOrder(note);
    if (result.ok && result.order) {
      setNote('');
      setCheckoutBanner({
        ok: true,
        message: `Order ${result.order.id} placed for $${result.order.total.toFixed(2)}!`,
        orderId: result.order.id,
      });
    } else {
      setCheckoutBanner({
        ok: false,
        message: result.message,
      });
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled">
        {checkoutBanner ? (
          <View
            style={[
              styles.banner,
              {
                backgroundColor: checkoutBanner.ok ? '#ECFDF5' : '#FEF2F2',
                borderColor: checkoutBanner.ok ? '#A7F3D0' : '#FECACA',
              },
            ]}>
            <View style={styles.bannerTextWrap}>
              <Text
                style={[
                  styles.bannerTitle,
                  { color: checkoutBanner.ok ? '#065F46' : '#991B1B' },
                ]}>
                {checkoutBanner.message}
              </Text>
            </View>
            {checkoutBanner.ok ? (
              <Pressable onPress={() => router.push('/orders')}>
                <Text style={styles.bannerAction}>View Orders</Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}

        {cartDetails.length === 0 ? (
          <EmptyState
            icon={{ ios: 'cart', android: 'shopping_cart', web: 'shopping_cart' }}
            title="Your cart is empty"
            message="Explore the catalog or ask the AI Shopping Assistant for recommendations."
            actionLabel="Browse Shop"
            onAction={() => router.push('/')}
          />
        ) : (
          <>
            <View style={styles.list}>
              {cartDetails.map(({ product, quantity, lineTotal }) => {
                const atMax = quantity >= product.stock;

                return (
                  <View
                    key={product.id}
                    style={[
                      styles.itemCard,
                      {
                        backgroundColor: theme.backgroundElement,
                        borderColor: theme.backgroundSelected,
                      },
                    ]}>
                    <View style={styles.itemTop}>
                      <View
                        style={[
                          styles.itemIcon,
                          { backgroundColor: `${product.accentColor}1A` },
                        ]}>
                        <SymbolView
                          name={product.icon}
                          size={24}
                          tintColor={product.accentColor}
                        />
                      </View>

                      <View style={styles.itemInfo}>
                        <Text style={[styles.itemName, { color: theme.text }]}>
                          {product.name}
                        </Text>
                        <Text style={[styles.itemMeta, { color: theme.textSecondary }]}>
                          ${product.price.toFixed(2)} each · {product.stock} in stock
                        </Text>
                      </View>

                      <Pressable
                        accessibilityLabel={`Remove ${product.name}`}
                        onPress={() => removeFromCart(product.id)}
                        hitSlop={8}
                        style={({ pressed }) => [styles.removeBtn, pressed && styles.pressed]}>
                        <SymbolView
                          name={{ ios: 'trash', android: 'delete', web: 'delete' }}
                          size={18}
                          tintColor="#EF4444"
                        />
                      </Pressable>
                    </View>

                    <View style={styles.itemBottom}>
                      <View style={styles.stepper}>
                        <Pressable
                          accessibilityLabel="Decrease quantity"
                          onPress={() => updateCartQuantity(product.id, quantity - 1)}
                          style={({ pressed }) => [
                            styles.stepBtn,
                            {
                              backgroundColor: theme.background,
                              borderColor: theme.backgroundSelected,
                            },
                            pressed && styles.pressed,
                          ]}>
                          <SymbolView
                            name={{ ios: 'minus', android: 'remove', web: 'remove' }}
                            size={15}
                            tintColor={theme.text}
                          />
                        </Pressable>

                        <Text style={[styles.qtyText, { color: theme.text }]}>{quantity}</Text>

                        <Pressable
                          accessibilityLabel="Increase quantity"
                          disabled={atMax}
                          onPress={() => updateCartQuantity(product.id, quantity + 1)}
                          style={({ pressed }) => [
                            styles.stepBtn,
                            {
                              backgroundColor: theme.background,
                              borderColor: theme.backgroundSelected,
                            },
                            atMax && styles.disabledBtn,
                            pressed && !atMax && styles.pressed,
                          ]}>
                          <SymbolView
                            name={{ ios: 'plus', android: 'add', web: 'add' }}
                            size={15}
                            tintColor={theme.text}
                          />
                        </Pressable>
                      </View>

                      <Text style={[styles.lineTotal, { color: theme.text }]}>
                        ${lineTotal.toFixed(2)}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>

            <View
              style={[
                styles.summaryCard,
                {
                  backgroundColor: theme.backgroundElement,
                  borderColor: theme.backgroundSelected,
                },
              ]}>
              <Text style={[styles.summaryHeading, { color: theme.text }]}>
                Order Summary ({cartCount} item{cartCount === 1 ? '' : 's'})
              </Text>

              <TextInput
                value={note}
                onChangeText={setNote}
                placeholder="Optional delivery note (e.g., leave at front desk)"
                placeholderTextColor={theme.textSecondary}
                style={[
                  styles.noteInput,
                  {
                    backgroundColor: theme.background,
                    borderColor: theme.backgroundSelected,
                    color: theme.text,
                  },
                ]}
              />

              <View style={styles.rowBetween}>
                <Text style={[styles.rowLabel, { color: theme.textSecondary }]}>Subtotal</Text>
                <Text style={[styles.rowValue, { color: theme.text }]}>
                  ${cartSubtotal.toFixed(2)}
                </Text>
              </View>

              <View style={styles.rowBetween}>
                <Text style={[styles.rowLabel, { color: theme.textSecondary }]}>
                  Shipping (Free over $100)
                </Text>
                <Text style={[styles.rowValue, { color: theme.text }]}>
                  {cartShipping === 0 ? 'FREE' : `$${cartShipping.toFixed(2)}`}
                </Text>
              </View>

              <View style={[styles.divider, { backgroundColor: theme.backgroundSelected }]} />

              <View style={styles.rowBetween}>
                <Text style={[styles.totalLabel, { color: theme.text }]}>Total</Text>
                <Text style={[styles.totalValue, { color: theme.text }]}>
                  ${cartTotal.toFixed(2)}
                </Text>
              </View>

              <Pressable
                onPress={handlePlaceOrder}
                style={({ pressed }) => [styles.checkoutBtn, pressed && styles.pressed]}>
                <SymbolView
                  name={{
                    ios: 'checkmark.circle.fill',
                    android: 'check_circle',
                    web: 'check_circle',
                  }}
                  size={20}
                  tintColor="#FFFFFF"
                />
                <Text style={styles.checkoutBtnText}>Place Mock Order</Text>
              </Pressable>
            </View>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.three,
    gap: Spacing.three,
    paddingBottom: Spacing.five,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    borderWidth: 1,
    borderRadius: 14,
    padding: Spacing.three,
  },
  bannerTextWrap: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  bannerAction: {
    fontSize: 13,
    fontWeight: '800',
    color: '#047857',
  },
  list: {
    gap: Spacing.three,
  },
  itemCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  itemTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  itemIcon: {
    width: 46,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemInfo: {
    flex: 1,
    gap: 2,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '700',
  },
  itemMeta: {
    fontSize: 12,
    fontWeight: '500',
  },
  removeBtn: {
    padding: 6,
  },
  itemBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledBtn: {
    opacity: 0.35,
  },
  qtyText: {
    fontSize: 15,
    fontWeight: '700',
    minWidth: 24,
    textAlign: 'center',
  },
  lineTotal: {
    fontSize: 16,
    fontWeight: '800',
  },
  summaryCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  summaryHeading: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 4,
  },
  noteInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 4,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowLabel: {
    fontSize: 14,
  },
  rowValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    marginVertical: 4,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '800',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '800',
  },
  checkoutBtn: {
    marginTop: Spacing.two,
    backgroundColor: '#4F46E5',
    borderRadius: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
  },
  checkoutBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.78,
  },
});
