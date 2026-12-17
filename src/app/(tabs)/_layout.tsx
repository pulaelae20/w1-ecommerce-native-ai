import { Tabs } from 'expo-router/js-tabs';
import { SymbolView } from 'expo-symbols';

import { AccountHeaderBar } from '@/components/ecommerce/account-header-bar';
import { useStore } from '@/context/store-context';
import { useTheme } from '@/hooks/use-theme';

export default function TabsLayout() {
  const { user, cartCount, orders } = useStore();
  const theme = useTheme();
  const isAdmin = user?.role === 'admin';

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#4F46E5',
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.background,
          borderTopColor: theme.backgroundSelected,
        },
        headerStyle: {
          backgroundColor: theme.background,
        },
        headerTintColor: theme.text,
        headerRight: () => <AccountHeaderBar />,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Shop',
          tabBarIcon: ({ color, size }) => (
            <SymbolView
              name={{ ios: 'storefront.fill', android: 'storefront', web: 'storefront' }}
              tintColor={color}
              size={size}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="assistant"
        options={{
          title: 'AI Helper',
          tabBarIcon: ({ color, size }) => (
            <SymbolView
              name={{ ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' }}
              tintColor={color}
              size={size}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="cart"
        options={{
          title: 'Cart',
          tabBarBadge: cartCount > 0 ? (cartCount > 99 ? '99+' : cartCount) : undefined,
          tabBarIcon: ({ color, size }) => (
            <SymbolView
              name={{ ios: 'cart.fill', android: 'shopping_cart', web: 'shopping_cart' }}
              tintColor={color}
              size={size}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="orders"
        options={{
          title: 'Orders',
          tabBarBadge: orders.length > 0 ? orders.length : undefined,
          tabBarIcon: ({ color, size }) => (
            <SymbolView
              name={{ ios: 'list.bullet.rectangle', android: 'receipt_long', web: 'receipt_long' }}
              tintColor={color}
              size={size}
            />
          ),
        }}
      />

      <Tabs.Protected guard={isAdmin}>
        <Tabs.Screen
          name="admin"
          options={{
            title: 'Admin',
            tabBarIcon: ({ color, size }) => (
              <SymbolView
                name={{
                  ios: 'wrench.and.screwdriver.fill',
                  android: 'admin_panel_settings',
                  web: 'admin_panel_settings',
                }}
                tintColor={color}
                size={size}
              />
            ),
          }}
        />
      </Tabs.Protected>
    </Tabs>
  );
}
