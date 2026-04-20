import { useState, useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../_layout';

const T = {
  bg: '#0A0A0B', bg2: '#141416', bg3: '#1C1C20',
  line: 'rgba(255,255,255,0.08)', line2: 'rgba(255,255,255,0.14)',
  text: '#FAFAFA', text2: 'rgba(255,255,255,0.62)', text3: 'rgba(255,255,255,0.38)',
  lime: '#BAFF29', limeDim: 'rgba(186,255,41,0.15)',
  mag: '#D946EF',  magDim: 'rgba(217,70,239,0.15)',
};

const fmtVol = (n) => n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
const fmtTime = (ms) => {
  const d = Math.floor((Date.now() - ms) / 3600e3);
  if (d < 1) return 'just now';
  if (d < 24) return `${d}h ago`;
  const days = Math.floor(d / 24);
  return days === 1 ? 'yesterday' : `${days}d ago`;
};

function SegBtn({ label, active, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.segBtn, active && styles.segBtnActive]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <Text style={[styles.segBtnText, active && styles.segBtnTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

function WorkoutRow({ w, unit, density }) {
  const weight = unit === 'kg' ? Math.round(w.weight / 2.205) : w.weight;
  const compact = density === 'compact';
  return (
    <View style={[styles.row, compact && styles.rowCompact, w.pr && styles.rowPR]}>
      {w.pr && <View style={styles.prBar} />}
      <View style={{ flex: 1, minWidth: 0 }}>
        <View style={styles.rowTop}>
          <Text style={styles.rowExercise} numberOfLines={1}>{w.exercise}</Text>
          {w.pr && (
            <View style={styles.prBadge}>
              <Text style={styles.prBadgeText}>⚡ PR</Text>
            </View>
          )}
        </View>
        <Text style={styles.rowMeta}>
          {weight}{unit} · {w.sets}×{w.reps} · {(w.weight * w.sets * w.reps).toLocaleString()} vol
        </Text>
      </View>
      <Text style={styles.rowTime}>{fmtTime(w.at)}</Text>
    </View>
  );
}

export default function WorkoutsScreen() {
  const { workouts, unit, density } = useApp();
  const [period, setPeriod] = useState('all');
  const compact = density === 'compact';

  const filtered = useMemo(() => {
    if (period === 'week') return workouts.filter(w => Date.now() - w.at < 7 * 24 * 3600e3);
    if (period === 'month') return workouts.filter(w => Date.now() - w.at < 30 * 24 * 3600e3);
    return workouts;
  }, [workouts, period]);

  const totalVol = filtered.reduce((s, w) => s + w.weight * w.sets * w.reps, 0);
  const prs = filtered.filter(w => w.pr).length;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerSub}>Training log</Text>
          <Text style={styles.headerTitle}>Workouts</Text>
        </View>

        {/* Stat strip */}
        <View style={styles.statStrip}>
          {[
            ['Sets', filtered.length, T.lime],
            ['Volume', fmtVol(totalVol), T.text],
            ['PRs', prs, T.mag],
          ].map(([label, value, color]) => (
            <View key={label} style={styles.statCard}>
              <Text style={styles.statLabel}>{label}</Text>
              <Text style={[styles.statValue, { color }]}>{value}</Text>
            </View>
          ))}
        </View>

        {/* Period control */}
        <View style={styles.segRow}>
          {[['all', 'All'], ['month', 'Month'], ['week', 'Week']].map(([v, l]) => (
            <SegBtn key={v} label={l} active={period === v} onPress={() => setPeriod(v)} />
          ))}
        </View>

        {/* Workout list */}
        <View style={{ gap: compact ? 4 : 8, marginBottom: 20 }}>
          {filtered.map(w => (
            <WorkoutRow key={w.id} w={w} unit={unit || 'lbs'} density={density} />
          ))}
          {filtered.length === 0 && (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No workouts yet in this range.</Text>
            </View>
          )}
        </View>

        {/* Plans teaser */}
        <View style={styles.plansCard}>
          <View style={styles.plansIcon}>
            <Text style={styles.plansIconText}>◈</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.plansTitle}>Fitness plans</Text>
            <Text style={styles.plansSub}>Push/Pull/Legs · 5/3/1 · Starting Strength</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0A0A0B' },
  scroll: { flex: 1, paddingHorizontal: 16 },
  header: { marginTop: 16, marginBottom: 20 },
  headerSub: {
    fontSize: 13, color: T.text3, fontWeight: '500',
    letterSpacing: 0.3, textTransform: 'uppercase',
  },
  headerTitle: { fontSize: 28, fontWeight: '700', color: T.text, letterSpacing: -0.8, marginTop: 2 },

  statStrip: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  statCard: {
    flex: 1, backgroundColor: T.bg2, borderRadius: 16,
    borderWidth: 1, borderColor: T.line, padding: 14,
  },
  statLabel: {
    fontSize: 10, color: T.text3, textTransform: 'uppercase',
    letterSpacing: 0.4, fontWeight: '600', marginBottom: 4,
  },
  statValue: { fontSize: 22, fontWeight: '700', letterSpacing: -0.8 },

  segRow: { flexDirection: 'row', gap: 6, marginBottom: 14 },
  segBtn: {
    flex: 1, paddingVertical: 9,
    backgroundColor: T.bg2, borderRadius: 10,
    borderWidth: 1, borderColor: T.line,
    alignItems: 'center',
  },
  segBtnActive: { backgroundColor: T.text, borderColor: T.text },
  segBtnText: { fontSize: 12, fontWeight: '600', color: T.text2 },
  segBtnTextActive: { color: '#000' },

  row: {
    backgroundColor: T.bg2, borderRadius: 16, padding: 14,
    borderWidth: 1, borderColor: T.line,
    flexDirection: 'row', alignItems: 'center', gap: 12,
    overflow: 'hidden',
  },
  rowCompact: { paddingVertical: 10, paddingHorizontal: 14 },
  rowPR: { borderColor: 'rgba(186,255,41,0.2)' },
  prBar: {
    position: 'absolute', left: 0, top: 0, bottom: 0,
    width: 3, backgroundColor: T.lime,
  },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 3 },
  rowExercise: { fontSize: 15, fontWeight: '600', color: T.text, letterSpacing: -0.2, flex: 1 },
  prBadge: {
    backgroundColor: T.limeDim, borderRadius: 999,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  prBadgeText: { fontSize: 10, color: T.lime, fontWeight: '600' },
  rowMeta: { fontSize: 12, color: T.text2, fontFamily: 'monospace' },
  rowTime: { fontSize: 11, color: T.text3, flexShrink: 0 },

  empty: {
    backgroundColor: T.bg2, borderRadius: 16, padding: 24,
    borderWidth: 1, borderStyle: 'dashed', borderColor: T.line2,
    alignItems: 'center',
  },
  emptyText: { color: T.text3, fontSize: 13 },

  plansCard: {
    backgroundColor: T.bg2, borderRadius: 20, padding: 18,
    borderWidth: 1, borderColor: T.line,
    flexDirection: 'row', alignItems: 'center', gap: 14,
  },
  plansIcon: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: T.magDim, borderWidth: 1, borderColor: T.mag,
    alignItems: 'center', justifyContent: 'center',
  },
  plansIconText: { fontSize: 18, color: T.mag },
  plansTitle: { fontSize: 15, fontWeight: '700', color: T.text, letterSpacing: -0.2 },
  plansSub: { fontSize: 12, color: T.text2, marginTop: 2 },
  chevron: { fontSize: 22, color: T.text3 },
});
