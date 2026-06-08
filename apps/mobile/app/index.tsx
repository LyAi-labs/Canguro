import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, radius, spacing } from '../theme';

export default function WelcomeScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>Canguro</Text>
        <Text style={styles.title}>Canguros de confianza, cerca de casa</Text>
        <Text style={styles.subtitle}>
          Encuentra cuidadores verificados en tu barrio o empieza a cuidar y generar ingresos.
        </Text>
      </View>

      <View style={styles.actions}>
        {/* CTA principal: familia busca canguro */}
        <Link href="/buscar" asChild>
          <Pressable style={({ pressed }) => [styles.btn, styles.btnPrimary, pressed && styles.pressed]}>
            <Text style={styles.btnPrimaryText}>Buscar canguro</Text>
          </Pressable>
        </Link>

        {/* CTA secundario: alta de canguro.
            TODO (auth): enrutar a /onboarding/sitter tras login. */}
        <Pressable
          style={({ pressed }) => [styles.btn, styles.btnSecondary, pressed && styles.pressed]}
          onPress={() => {
            // TODO: navegación al flujo "Soy canguro" (registro + perfil + KYC).
          }}
        >
          <Text style={styles.btnSecondaryText}>Soy canguro</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.cream,
    paddingHorizontal: spacing.lg,
    justifyContent: 'space-between',
  },
  hero: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.sm,
  },
  kicker: {
    color: colors.coral,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
    fontSize: 14,
  },
  title: {
    color: colors.ink,
    fontSize: 32,
    fontWeight: '800',
    lineHeight: 38,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 16,
    lineHeight: 22,
    marginTop: spacing.sm,
  },
  actions: {
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  btn: {
    height: 56,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnPrimary: { backgroundColor: colors.coral },
  btnPrimaryText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  btnSecondary: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: colors.teal,
  },
  btnSecondaryText: { color: colors.tealDark, fontSize: 17, fontWeight: '700' },
  pressed: { opacity: 0.85 },
});
