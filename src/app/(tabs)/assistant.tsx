import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Spacing } from '@/constants/theme';
import { useStore } from '@/context/store-context';
import { useTheme } from '@/hooks/use-theme';
import { getShoppingRecommendations } from '@/services/ai-assistant';
import type { AIRecommendationResult } from '@/types/ecommerce';

const QUICK_PROMPTS = [
  'WFH desk gear under $150',
  'Gym & running essentials',
  'Travel gifts under $70',
  'Best wireless audio',
];

export default function AssistantScreen() {
  const { products, addToCart, getCartQuantity } = useStore();
  const theme = useTheme();

  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AIRecommendationResult | null>(null);
  const [cartNotice, setCartNotice] = useState<string | null>(null);
  const [validationNotice, setValidationNotice] = useState<string | null>(null);

  const runAssistant = async (inputText: string) => {
    const trimmed = inputText.trim();
    setCartNotice(null);

    if (!trimmed) {
      setValidationNotice('Tip: Try describing a budget or use case, or tap a quick prompt below.');
    } else {
      setValidationNotice(null);
    }

    setLoading(true);
    try {
      const response = await getShoppingRecommendations(trimmed, products);
      setResult(response);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickPrompt = (chip: string) => {
    setPrompt(chip);
    void runAssistant(chip);
  };

  const handleAddRecommended = (productId: string) => {
    const res = addToCart(productId, 1);
    setCartNotice(res.message);
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled">
        <View
          style={[
            styles.heroCard,
            { backgroundColor: '#4F46E512', borderColor: '#4F46E533' },
          ]}>
          <View style={styles.heroHeader}>
            <View style={styles.sparkBadge}>
              <SymbolView
                name={{ ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' }}
                size={20}
                tintColor="#FFFFFF"
              />
            </View>
            <View style={styles.heroTextCol}>
              <Text style={[styles.heroTitle, { color: theme.text }]}>
                AI Shopping Assistant
              </Text>
              <Text style={[styles.heroSub, { color: theme.textSecondary }]}>
                Ask by budget, category, or use case — works offline out of the box.
              </Text>
            </View>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}>
            {QUICK_PROMPTS.map((chip) => (
              <Pressable
                key={chip}
                onPress={() => handleQuickPrompt(chip)}
                style={({ pressed }) => [
                  styles.quickChip,
                  {
                    backgroundColor: theme.background,
                    borderColor: theme.backgroundSelected,
                  },
                  pressed && styles.pressed,
                ]}>
                <Text style={[styles.quickChipText, { color: theme.text }]}>{chip}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <View style={styles.inputRow}>
          <TextInput
            value={prompt}
            onChangeText={(text) => {
              setPrompt(text);
              if (validationNotice) setValidationNotice(null);
            }}
            placeholder='e.g. "Office upgrade under $150"'
            placeholderTextColor={theme.textSecondary}
            onSubmitEditing={() => void runAssistant(prompt)}
            returnKeyType="search"
            style={[
              styles.input,
              {
                backgroundColor: theme.backgroundElement,
                borderColor: theme.backgroundSelected,
                color: theme.text,
              },
            ]}
          />
          <Pressable
            disabled={loading}
            onPress={() => void runAssistant(prompt)}
            style={({ pressed }) => [
              styles.sendBtn,
              loading && styles.disabledBtn,
              pressed && styles.pressed,
            ]}>
            {loading ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <SymbolView
                name={{ ios: 'paperplane.fill', android: 'send', web: 'send' }}
                size={18}
                tintColor="#FFFFFF"
              />
            )}
          </Pressable>
        </View>

        {validationNotice ? (
          <Text style={[styles.noticeText, { color: theme.textSecondary }]}>
            {validationNotice}
          </Text>
        ) : null}

        {cartNotice ? (
          <View style={styles.cartBanner}>
            <Text style={styles.cartBannerText} numberOfLines={2}>
              {cartNotice}
            </Text>
            <Pressable onPress={() => router.push('/cart')} hitSlop={8}>
              <Text style={styles.cartBannerLink}>View Cart</Text>
            </Pressable>
          </View>
        ) : null}

        {result ? (
          <View style={styles.resultsWrap}>
            <View
              style={[
                styles.summaryCard,
                {
                  backgroundColor: theme.backgroundElement,
                  borderColor: theme.backgroundSelected,
                },
              ]}>
              <Text style={[styles.summaryLabel, { color: '#4F46E5' }]}>
                {result.source === 'external' ? 'AI Recommendation' : 'Smart Assistant'}
              </Text>
              <Text style={[styles.summaryText, { color: theme.text }]}>
                {result.summary}
              </Text>
              {result.usedFallbackNotice ? (
                <Text style={[styles.fallbackNote, { color: theme.textSecondary }]}>
                  {result.usedFallbackNotice}
                </Text>
              ) : null}
            </View>

            {result.recommendations.map(({ product, reason }) => {
              const inCartQty = getCartQuantity(product.id);
              const outOfStock = product.stock <= 0;
              const atMax = !outOfStock && inCartQty >= product.stock;
              const canAdd = !outOfStock && !atMax;

              return (
                <View
                  key={product.id}
                  style={[
                    styles.recCard,
                    {
                      backgroundColor: theme.backgroundElement,
                      borderColor: theme.backgroundSelected,
                    },
                  ]}>
                  <View style={styles.recTop}>
                    <View
                      style={[
                        styles.recIcon,
                        { backgroundColor: `${product.accentColor}1A` },
                      ]}>
                      <SymbolView
                        name={product.icon}
                        size={24}
                        tintColor={product.accentColor}
                      />
                    </View>
                    <View style={styles.recInfo}>
                      <Text style={[styles.recName, { color: theme.text }]}>
                        {product.name}
                      </Text>
                      <Text style={[styles.recMeta, { color: theme.textSecondary }]}>
                        {product.category} · ${product.price.toFixed(2)} ·{' '}
                        {outOfStock ? 'Out of stock' : `${product.stock} left`}
                      </Text>
                    </View>
                  </View>

                  <Text style={[styles.recReason, { color: theme.textSecondary }]}>
                    {reason}
                  </Text>

                  <View style={styles.recActions}>
                    <Pressable
                      onPress={() =>
                        router.push({
                          pathname: '/product/[id]',
                          params: { id: product.id },
                        })
                      }
                      style={({ pressed }) => [
                        styles.viewBtn,
                        { borderColor: theme.backgroundSelected },
                        pressed && styles.pressed,
                      ]}>
                      <Text style={[styles.viewBtnText, { color: theme.text }]}>
                        View Item
                      </Text>
                    </Pressable>

                    <Pressable
                      disabled={!canAdd}
                      onPress={() => handleAddRecommended(product.id)}
                      style={({ pressed }) => [
                        styles.addBtn,
                        {
                          backgroundColor: canAdd ? '#4F46E5' : theme.backgroundSelected,
                        },
                        pressed && canAdd && styles.pressed,
                      ]}>
                      <Text
                        style={[
                          styles.addBtnText,
                          { color: canAdd ? '#FFFFFF' : theme.textSecondary },
                        ]}>
                        {outOfStock ? 'Sold Out' : atMax ? 'Max in Cart' : 'Add to Cart'}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </View>
        ) : (
          <View
            style={[
              styles.placeholderBox,
              {
                backgroundColor: theme.backgroundElement,
                borderColor: theme.backgroundSelected,
              },
            ]}>
            <Text style={[styles.placeholderTitle, { color: theme.text }]}>
              Ready to help you shop
            </Text>
            <Text style={[styles.placeholderBody, { color: theme.textSecondary }]}>
              Ask for gift ideas, budget limits (like &ldquo;under $100&rdquo;), or activities
              such as travel, coding, or fitness.
            </Text>
          </View>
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
  heroCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  sparkBadge: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#4F46E5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTextCol: {
    flex: 1,
    gap: 2,
  },
  heroTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  heroSub: {
    fontSize: 13,
    lineHeight: 18,
  },
  chipsRow: {
    gap: Spacing.two,
  },
  quickChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  quickChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  inputRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
  },
  sendBtn: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#4F46E5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledBtn: {
    opacity: 0.6,
  },
  noticeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  cartBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  cartBannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: '#065F46',
  },
  cartBannerLink: {
    fontSize: 13,
    fontWeight: '800',
    color: '#047857',
  },
  resultsWrap: {
    gap: Spacing.three,
  },
  summaryCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: Spacing.three,
    gap: 4,
  },
  summaryLabel: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  summaryText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  fallbackNote: {
    fontSize: 12,
    marginTop: 4,
  },
  recCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  recTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  recIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recInfo: {
    flex: 1,
    gap: 2,
  },
  recName: {
    fontSize: 15,
    fontWeight: '700',
  },
  recMeta: {
    fontSize: 13,
    fontWeight: '600',
  },
  recReason: {
    fontSize: 13,
    lineHeight: 19,
  },
  recActions: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: 4,
  },
  viewBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  viewBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  addBtn: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  addBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  placeholderBox: {
    borderRadius: 16,
    borderWidth: 1,
    padding: Spacing.four,
    gap: 6,
    alignItems: 'center',
  },
  placeholderTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  placeholderBody: {
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.78,
  },
});
