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
import { SafeAreaView } from 'react-native-safe-area-context';

import { Spacing } from '@/constants/theme';
import { useStore } from '@/context/store-context';
import { DEMO_CREDENTIALS } from '@/data/mock-products';
import { useTheme } from '@/hooks/use-theme';

export default function LoginScreen() {
  const { loginAsDemo, loginWithCredentials } = useStore();
  const theme = useTheme();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleManualLogin = () => {
    const result = loginWithCredentials(email, password);
    if (!result.ok) {
      setError(result.message);
    } else {
      setError(null);
    }
  };

  const handleDemoLogin = (role: 'customer' | 'admin') => {
    setError(null);
    loginAsDemo(role);
  };
  const handleQuickFill = (role: 'customer' | 'admin') => {
    const cred = DEMO_CREDENTIALS[role];
    setEmail(cred.email);
    setPassword(cred.password);
    setError(null);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <View style={styles.logoBadge}>
              <SymbolView
                name={{ ios: 'bag.fill', android: 'shopping_bag', web: 'shopping_bag' }}
                size={32}
                tintColor="#FFFFFF"
              />
            </View>
            <Text style={[styles.title, { color: theme.text }]}>ShopSmart Prototype</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Sign in with a 1-tap demo account or test credentials below.
            </Text>
          </View>

          <View
            style={[
              styles.card,
              {
                backgroundColor: theme.backgroundElement,
                borderColor: theme.backgroundSelected,
              },
            ]}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>1-Tap Demo Sign In</Text>

            <Pressable
              onPress={() => handleDemoLogin('customer')}
              style={({ pressed }) => [styles.demoPrimaryBtn, pressed && styles.pressed]}>
              <SymbolView
                name={{ ios: 'person.fill', android: 'person', web: 'person' }}
                size={20}
                tintColor="#FFFFFF"
              />
              <View style={styles.btnTextCol}>
                <Text style={styles.demoPrimaryTitle}>Continue as Demo Customer</Text>
                <Text style={styles.demoPrimarySub}>
                  Browse catalog, AI assistant, cart & checkout
                </Text>
              </View>
            </Pressable>

            <Pressable
              onPress={() => handleDemoLogin('admin')}
              style={({ pressed }) => [
                styles.demoAdminBtn,
                { borderColor: '#F59E0B', backgroundColor: '#FEF3C7' },
                pressed && styles.pressed,
              ]}>
              <SymbolView
                name={{
                  ios: 'wrench.and.screwdriver.fill',
                  android: 'admin_panel_settings',
                  web: 'admin_panel_settings',
                }}
                size={20}
                tintColor="#92400E"
              />
              <View style={styles.btnTextCol}>
                <Text style={[styles.demoAdminTitle, { color: '#78350F' }]}>
                  Continue as Demo Admin
                </Text>
                <Text style={[styles.demoAdminSub, { color: '#92400E' }]}>
                  Full shopping access + Inventory Admin tab
                </Text>
              </View>
            </Pressable>
          </View>

          <View
            style={[
              styles.card,
              {
                backgroundColor: theme.backgroundElement,
                borderColor: theme.backgroundSelected,
              },
            ]}>
            <View style={styles.formHeaderRow}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Or Sign In with Credentials
              </Text>
              <View style={styles.quickFillRow}>
                <Pressable
                  onPress={() => handleQuickFill('customer')}
                  style={({ pressed }) => [
                    styles.fillChip,
                    { backgroundColor: theme.backgroundSelected },
                    pressed && styles.pressed,
                  ]}>
                  <Text style={[styles.fillChipText, { color: theme.text }]}>Fill User</Text>
                </Pressable>
                <Pressable
                  onPress={() => handleQuickFill('admin')}
                  style={({ pressed }) => [
                    styles.fillChip,
                    { backgroundColor: theme.backgroundSelected },
                    pressed && styles.pressed,
                  ]}>
                  <Text style={[styles.fillChipText, { color: theme.text }]}>Fill Admin</Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.credentialsBox}>
              <Text style={[styles.credLine, { color: theme.textSecondary }]}>
                Customer: {DEMO_CREDENTIALS.customer.email} / {DEMO_CREDENTIALS.customer.password}
              </Text>
              <Text style={[styles.credLine, { color: theme.textSecondary }]}>
                Admin: {DEMO_CREDENTIALS.admin.email} / {DEMO_CREDENTIALS.admin.password}
              </Text>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Email</Text>
              <TextInput
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (error) setError(null);
                }}
                placeholder="customer@demo.com"
                placeholderTextColor={theme.textSecondary}
                autoCapitalize="none"
                keyboardType="email-address"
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

            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Password</Text>
              <TextInput
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (error) setError(null);
                }}
                placeholder="Enter demo password"
                placeholderTextColor={theme.textSecondary}
                secureTextEntry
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

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <Pressable
              onPress={handleManualLogin}
              style={({ pressed }) => [styles.signInBtn, pressed && styles.pressed]}>
              <Text style={styles.signInBtnText}>Sign In</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.three,
    paddingBottom: Spacing.five,
    gap: Spacing.three,
    maxWidth: 560,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.three,
  },
  logoBadge: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: '#4F46E5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  demoPrimaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    backgroundColor: '#4F46E5',
    padding: Spacing.three,
    borderRadius: 14,
  },
  demoPrimaryTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  demoPrimarySub: {
    color: '#E0E7FF',
    fontSize: 12,
    marginTop: 2,
  },
  demoAdminBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: 14,
    borderWidth: 1,
  },
  demoAdminTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  demoAdminSub: {
    fontSize: 12,
    marginTop: 2,
  },
  btnTextCol: {
    flex: 1,
  },
  formHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  quickFillRow: {
    flexDirection: 'row',
    gap: 6,
  },
  fillChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  fillChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  credentialsBox: {
    gap: 2,
  },
  credLine: {
    fontSize: 12,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 13,
    fontWeight: '600',
  },
  signInBtn: {
    backgroundColor: '#111827',
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  signInBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.78,
  },
});
