import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { api, ApiError, type SitterResult } from '../lib/api';
import { colors, radius, spacing } from '../theme';

// Ubicación de ejemplo: Plaça de Catalunya, Barcelona.
// TODO (mapa nativo): sustituir por la ubicación real del usuario
// (expo-location) y un mapa con react-native-maps / @rnmapbox/maps,
// pintando los resultados como pines sobre la ubicación difuminada.
const DEFAULT_QUERY = {
  lat: 41.3874,
  lng: 2.1686,
  radiusMeters: 5000,
  ageGroups: [],
  languages: [],
  limit: 60,
} as const;

function formatRate(cents: number): string {
  return `${(cents / 100).toFixed(0)} €/h`;
}

function formatDistance(meters: number): string {
  return meters < 1000 ? `${meters} m` : `${(meters / 1000).toFixed(1)} km`;
}

export default function BuscarScreen() {
  const [items, setItems] = useState<SitterResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (signal?: AbortSignal) => {
    setError(null);
    try {
      const results = await api.search(DEFAULT_QUERY, { signal });
      setItems(results);
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
      const msg =
        e instanceof ApiError
          ? `No se pudo cargar (${e.status}). Revisa que la API esté en marcha.`
          : 'No se pudo conectar con el servidor.';
      setError(msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    void load(ctrl.signal);
    return () => ctrl.abort();
  }, [load]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    void load();
  }, [load]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.coral} size="large" />
        <Text style={styles.muted}>Buscando canguros cerca…</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
        <Pressable style={styles.retryBtn} onPress={() => load()}>
          <Text style={styles.retryText}>Reintentar</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <FlatList
      data={items}
      keyExtractor={(it) => it.sitterId}
      contentContainerStyle={styles.list}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.coral} />
      }
      ListEmptyComponent={
        <View style={styles.center}>
          <Text style={styles.muted}>No hay canguros disponibles en esta zona todavía.</Text>
        </View>
      }
      renderItem={({ item }) => (
        // TODO: navegar al perfil del canguro: router.push(`/sitter/${item.sitterId}`)
        <Pressable style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{item.firstName.charAt(0).toUpperCase()}</Text>
          </View>
          <View style={styles.cardBody}>
            <View style={styles.cardTopRow}>
              <Text style={styles.name}>{item.firstName}</Text>
              <Text style={styles.rate}>{formatRate(item.hourlyRate)}</Text>
            </View>
            {item.headline ? (
              <Text style={styles.headline} numberOfLines={1}>
                {item.headline}
              </Text>
            ) : null}
            <View style={styles.metaRow}>
              <Text style={styles.badge}>★ {item.ratingAvg.toFixed(1)} ({item.ratingCount})</Text>
              <Text style={styles.metaDot}>·</Text>
              <Text style={styles.trust}>Confianza {item.trustScore}</Text>
              <Text style={styles.metaDot}>·</Text>
              <Text style={styles.meta}>{formatDistance(item.distanceMeters)}</Text>
            </View>
          </View>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.md, gap: spacing.md, backgroundColor: colors.cream, flexGrow: 1 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.cream,
  },
  muted: { color: colors.muted, fontSize: 15, textAlign: 'center' },
  errorText: { color: colors.coralDark, fontSize: 15, textAlign: 'center' },
  retryBtn: {
    backgroundColor: colors.coral,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
  },
  retryText: { color: '#fff', fontWeight: '700' },
  card: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  pressed: { opacity: 0.9 },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: radius.pill,
    backgroundColor: colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 22, fontWeight: '800' },
  cardBody: { flex: 1, gap: 2, justifyContent: 'center' },
  cardTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { color: colors.ink, fontSize: 17, fontWeight: '700' },
  rate: { color: colors.coralDark, fontSize: 15, fontWeight: '800' },
  headline: { color: colors.muted, fontSize: 14 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4, flexWrap: 'wrap' },
  badge: { color: colors.ink, fontSize: 13, fontWeight: '600' },
  trust: { color: colors.tealDark, fontSize: 13, fontWeight: '600' },
  meta: { color: colors.muted, fontSize: 13 },
  metaDot: { color: colors.border },
});
