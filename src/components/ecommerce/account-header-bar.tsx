import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useStore } from '@/context/store-context';
import { useTheme } from '@/hooks/use-theme';

export function AccountHeaderBar() {
  const { user, logout } = useStore();
  const theme = useTheme();

  if (!user) return null;

  const isAdmin = user.role === 'admin';

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.rolePill,
          { backgroundColor: isAdmin ? '#FEF3C7' : '#EEF2FF' },
        ]}>
        <Text
          style={[
            styles.roleText,
            { color: isAdmin ? '#92400E' : '#3730A3' },
          ]}>
          {isAdmin ? 'Admin' : 'Customer'}
        </Text>
      </View>

      <Pressable
        accessibilityLabel="Sign out"
        onPress={logout}
        style={({ pressed }) => [
          styles.logoutBtn,
          { backgroundColor: theme.backgroundElement },
          pressed && styles.pressed,
        ]}>
        <SymbolView
          name={{ ios: 'rectangle.portrait.and.arrow.right', android: 'logout', web: 'logout' }}
          size={16}
          tintColor={theme.text}
        />
        <Text style={[styles.logoutText, { color: theme.text }]}>Switch</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginRight: 12,
  },
  rolePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  roleText: {
    fontSize: 12,
    fontWeight: '700',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  logoutText: {
    fontSize: 12,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.7,
  },
});
