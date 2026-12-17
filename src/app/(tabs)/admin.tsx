import { router } from 'expo-router';
import { useEffect, useState } from 'react';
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
import type { Product } from '@/types/ecommerce';

const SUGGESTED_CATEGORIES = ['Audio', 'Wearables', 'Workspace', 'Smart Home', 'Accessories'];

interface AdminProductRowProps {
  product: Product;
  onUpdate: (
    productId: string,
    updates: { price?: number; stock?: number }
  ) => { ok: boolean; message: string };
}

function AdminProductRow({ product, onUpdate }: AdminProductRowProps) {
  const theme = useTheme();
  const [priceDraft, setPriceDraft] = useState(product.price.toFixed(2));
  const [stockDraft, setStockDraft] = useState(String(product.stock));
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    setPriceDraft(product.price.toFixed(2));
    setStockDraft(String(product.stock));
  }, [product.price, product.stock]);

  const handleSave = () => {
    const trimmedPrice = priceDraft.trim();
    const trimmedStock = stockDraft.trim();
    const parsedPrice = Number(trimmedPrice);
    const parsedStock = Number(trimmedStock);

    if (!trimmedPrice || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setStatus({ ok: false, text: 'Enter a valid price greater than $0.' });
      return;
    }
    if (!trimmedStock || !Number.isInteger(parsedStock) || parsedStock < 0) {
      setStatus({ ok: false, text: 'Stock must be a whole number ≥ 0.' });
      return;
    }

    const res = onUpdate(product.id, { price: parsedPrice, stock: parsedStock });
    setStatus({ ok: res.ok, text: res.message });
  };

  const adjustStock = (delta: number) => {
    const trimmedStock = stockDraft.trim();
    const current = Number(trimmedStock);
    const base =
      trimmedStock !== '' && Number.isInteger(current) && current >= 0
        ? current
        : product.stock;
    const next = Math.max(0, base + delta);
    setStockDraft(String(next));
    const res = onUpdate(product.id, { stock: next });
    setStatus({ ok: res.ok, text: res.message });
  };

  return (
    <View
      style={[
        styles.inventoryCard,
        {
          backgroundColor: theme.backgroundElement,
          borderColor: theme.backgroundSelected,
        },
      ]}>
      <View style={styles.inventoryHeader}>
        <View style={styles.inventoryTitleCol}>
          <Text style={[styles.productName, { color: theme.text }]}>{product.name}</Text>
          <Text style={[styles.productCategory, { color: theme.textSecondary }]}>
            {product.category} · Current: ${product.price.toFixed(2)} ({product.stock} left)
          </Text>
        </View>
      </View>

      <View style={styles.editRow}>
        <View style={styles.editCol}>
          <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Price ($)</Text>
          <TextInput
            value={priceDraft}
            onChangeText={setPriceDraft}
            keyboardType="decimal-pad"
            style={[
              styles.smallInput,
              {
                backgroundColor: theme.background,
                borderColor: theme.backgroundSelected,
                color: theme.text,
              },
            ]}
          />
        </View>

        <View style={styles.editCol}>
          <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Stock</Text>
          <View style={styles.stockStepper}>
            <Pressable
              onPress={() => adjustStock(-1)}
              style={({ pressed }) => [
                styles.miniBtn,
                {
                  backgroundColor: theme.background,
                  borderColor: theme.backgroundSelected,
                },
                pressed && styles.pressed,
              ]}>
              <Text style={[styles.miniBtnText, { color: theme.text }]}>-</Text>
            </Pressable>

            <TextInput
              value={stockDraft}
              onChangeText={setStockDraft}
              keyboardType="number-pad"
              style={[
                styles.stockInput,
                {
                  backgroundColor: theme.background,
                  borderColor: theme.backgroundSelected,
                  color: theme.text,
                },
              ]}
            />

            <Pressable
              onPress={() => adjustStock(1)}
              style={({ pressed }) => [
                styles.miniBtn,
                {
                  backgroundColor: theme.background,
                  borderColor: theme.backgroundSelected,
                },
                pressed && styles.pressed,
              ]}>
              <Text style={[styles.miniBtnText, { color: theme.text }]}>+</Text>
            </Pressable>
          </View>
        </View>

        <Pressable
          onPress={handleSave}
          style={({ pressed }) => [styles.saveBtn, pressed && styles.pressed]}>
          <Text style={styles.saveBtnText}>Save</Text>
        </Pressable>
      </View>

      {status ? (
        <Text style={[styles.statusMsg, { color: status.ok ? '#059669' : '#EF4444' }]}>
          {status.text}
        </Text>
      ) : null}
    </View>
  );
}

export default function AdminScreen() {
  const { user, products, addProduct, updateProductInventory } = useStore();
  const theme = useTheme();

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Workspace');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('10');
  const [description, setDescription] = useState('');
  const [formFeedback, setFormFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  if (user?.role !== 'admin') {
    return (
      <View style={[styles.guardContainer, { backgroundColor: theme.background }]}>
        <EmptyState
          icon={{
            ios: 'lock.shield.fill',
            android: 'admin_panel_settings',
            web: 'admin_panel_settings',
          }}
          title="Admin access only"
          message="Sign in as Demo Admin to add products or edit inventory."
          actionLabel="Back to Shop"
          onAction={() => router.replace('/')}
        />
      </View>
    );
  }

  const handleCreateProduct = () => {
    const trimmedPrice = price.trim();
    const trimmedStock = stock.trim();
    const parsedPrice = Number(trimmedPrice);
    const parsedStock = Number(trimmedStock);

    if (!name.trim()) {
      setFormFeedback({ ok: false, text: 'Please enter a product name.' });
      return;
    }
    if (!category.trim()) {
      setFormFeedback({ ok: false, text: 'Please enter a category.' });
      return;
    }
    if (!trimmedPrice || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setFormFeedback({ ok: false, text: 'Price must be greater than $0.' });
      return;
    }
    if (!trimmedStock || !Number.isInteger(parsedStock) || parsedStock < 0) {
      setFormFeedback({ ok: false, text: 'Initial stock must be a whole number ≥ 0.' });
      return;
    }

    const res = addProduct({
      name,
      category,
      price: parsedPrice,
      stock: parsedStock,
      description,
    });

    setFormFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setName('');
      setPrice('');
      setStock('10');
      setDescription('');
    }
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
            styles.formCard,
            {
              backgroundColor: theme.backgroundElement,
              borderColor: theme.backgroundSelected,
            },
          ]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Add New Product</Text>

          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Product name (e.g., USB-C Hub Pro)"
            placeholderTextColor={theme.textSecondary}
            style={[
              styles.input,
              {
                backgroundColor: theme.background,
                borderColor: theme.backgroundSelected,
                color: theme.text,
              },
            ]}
          />

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.catChips}>
            {SUGGESTED_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <Pressable
                  key={cat}
                  onPress={() => setCategory(cat)}
                  style={[
                    styles.catChip,
                    {
                      backgroundColor: active ? '#4F46E5' : theme.background,
                      borderColor: active ? '#4F46E5' : theme.backgroundSelected,
                    },
                  ]}>
                  <Text style={[styles.catChipText, { color: active ? '#FFFFFF' : theme.text }]}>
                    {cat}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <TextInput
            value={category}
            onChangeText={setCategory}
            placeholder="Category"
            placeholderTextColor={theme.textSecondary}
            style={[
              styles.input,
              {
                backgroundColor: theme.background,
                borderColor: theme.backgroundSelected,
                color: theme.text,
              },
            ]}
          />

          <View style={styles.dualRow}>
            <View style={styles.halfCol}>
              <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Price ($)</Text>
              <TextInput
                value={price}
                onChangeText={setPrice}
                placeholder="49.99"
                placeholderTextColor={theme.textSecondary}
                keyboardType="decimal-pad"
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.background,
                    borderColor: theme.backgroundSelected,
                    color: theme.text,
                  },
                ]}
              />
            </View>

            <View style={styles.halfCol}>
              <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
                Initial Stock
              </Text>
              <TextInput
                value={stock}
                onChangeText={setStock}
                placeholder="10"
                placeholderTextColor={theme.textSecondary}
                keyboardType="number-pad"
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.background,
                    borderColor: theme.backgroundSelected,
                    color: theme.text,
                  },
                ]}
              />
            </View>
          </View>

          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Short product description"
            placeholderTextColor={theme.textSecondary}
            multiline
            numberOfLines={2}
            style={[
              styles.input,
              styles.textArea,
              {
                backgroundColor: theme.background,
                borderColor: theme.backgroundSelected,
                color: theme.text,
              },
            ]}
          />

          {formFeedback ? (
            <Text
              style={[
                styles.statusMsg,
                { color: formFeedback.ok ? '#059669' : '#EF4444' },
              ]}>
              {formFeedback.text}
            </Text>
          ) : null}

          <Pressable
            onPress={handleCreateProduct}
            style={({ pressed }) => [styles.createBtn, pressed && styles.pressed]}>
            <Text style={styles.createBtnText}>Add Product to Catalog</Text>
          </Pressable>
        </View>

        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Manage Inventory ({products.length})
        </Text>

        {products.map((product) => (
          <AdminProductRow
            key={product.id}
            product={product}
            onUpdate={updateProductInventory}
          />
        ))}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  guardContainer: {
    flex: 1,
    padding: Spacing.three,
    justifyContent: 'center',
  },
  scrollContent: {
    padding: Spacing.three,
    gap: Spacing.three,
    paddingBottom: Spacing.five,
  },
  formCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  textArea: {
    minHeight: 64,
    textAlignVertical: 'top',
  },
  catChips: {
    gap: 8,
    paddingVertical: 2,
  },
  catChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  catChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  dualRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  halfCol: {
    flex: 1,
    gap: 4,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  createBtn: {
    backgroundColor: '#4F46E5',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 4,
  },
  createBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  inventoryCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  inventoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  inventoryTitleCol: {
    flex: 1,
    gap: 2,
  },
  productName: {
    fontSize: 15,
    fontWeight: '700',
  },
  productCategory: {
    fontSize: 12,
  },
  editRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.two,
  },
  editCol: {
    flex: 1,
    gap: 4,
  },
  smallInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
  },
  stockStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  miniBtn: {
    width: 32,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniBtnText: {
    fontSize: 16,
    fontWeight: '700',
  },
  stockInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 8,
    fontSize: 14,
    textAlign: 'center',
    minWidth: 44,
  },
  saveBtn: {
    backgroundColor: '#111827',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  statusMsg: {
    fontSize: 12,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.78,
  },
});
