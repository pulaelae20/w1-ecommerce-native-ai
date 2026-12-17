import { router } from 'expo-router';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { EmptyState } from '@/components/ecommerce/empty-state';
import { Spacing } from '@/constants/theme';
import { useStore } from '@/context/store-context';
import { useTheme } from '@/hooks/use-theme';

function formatOrderDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function OrdersScreen() {
  const { orders } = useStore();
  const theme = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View
            style={[
              styles.card,
              {
                backgroundColor: theme.backgroundElement,
                borderColor: theme.backgroundSelected,
              },
            ]}>
            <View style={styles.headerRow}>
              <View>
                <Text style={[styles.orderId, { color: theme.text }]}>{item.id}</Text>
                <Text style={[styles.timestamp, { color: theme.textSecondary }]}>
                  {formatOrderDate(item.createdAt)} · {item.customerEmail}
                </Text>
              </View>

              <View style={styles.statusPill}>
                <Text style={styles.statusText}>{item.status}</Text>
              </View>
            </View>

            <View style={[styles.divider, { backgroundColor: theme.backgroundSelected }]} />

            <View style={styles.itemsList}>
              {item.items.map((line) => (
                <View key={line.productId} style={styles.lineRow}>
                  <Text style={[styles.lineName, { color: theme.text }]} numberOfLines={1}>
                    {line.quantity} × {line.name}
                  </Text>
                  <Text style={[styles.linePrice, { color: theme.textSecondary }]}>
                    ${line.lineTotal.toFixed(2)}
                  </Text>
                </View>
              ))}
            </View>

            {item.note ? (
              <Text style={[styles.noteText, { color: theme.textSecondary }]}>
                Note: {item.note}
              </Text>
            ) : null}

            <View style={[styles.divider, { backgroundColor: theme.backgroundSelected }]} />

            <View style={styles.totalRow}>
              <Text style={[styles.totalLabel, { color: theme.textSecondary }]}>
                Subtotal ${item.subtotal.toFixed(2)} · Shipping{' '}
                {item.shipping === 0 ? 'Free' : `$${item.shipping.toFixed(2)}`}
              </Text>
              <Text style={[styles.totalAmount, { color: theme.text }]}>
                ${item.total.toFixed(2)}
              </Text>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <EmptyState
            icon={{ ios: 'list.bullet.rectangle', android: 'receipt_long', web: 'receipt_long' }}
            title="No orders yet"
            message="Items you check out from your Cart will appear here with itemized receipts."
            actionLabel="Go to Shop"
            onAction={() => router.push('/')}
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
  listContent: {
    padding: Spacing.three,
    gap: Spacing.three,
    paddingBottom: Spacing.five,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.two,
  },
  orderId: {
    fontSize: 16,
    fontWeight: '800',
  },
  timestamp: {
    fontSize: 12,
    marginTop: 2,
  },
  statusPill: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusText: {
    color: '#065F46',
    fontSize: 12,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    marginVertical: 2,
  },
  itemsList: {
    gap: 6,
  },
  lineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.two,
  },
  lineName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  linePrice: {
    fontSize: 14,
    fontWeight: '600',
  },
  noteText: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.two,
  },
  totalLabel: {
    flex: 1,
    fontSize: 12,
  },
  totalAmount: {
    fontSize: 17,
    fontWeight: '800',
  },
});
