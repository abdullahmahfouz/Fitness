import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../_layout';

const T = {
  bg: '#0A0A0B', bg2: '#141416', bg3: '#1C1C20',
  line: 'rgba(255,255,255,0.08)', line2: 'rgba(255,255,255,0.14)',
  text: '#FAFAFA', text2: 'rgba(255,255,255,0.62)', text3: 'rgba(255,255,255,0.38)',
  lime: '#BAFF29', limeDim: 'rgba(186,255,41,0.15)',
  mag: '#D946EF',  magDim: 'rgba(217,70,239,0.15)',
  silver: '#C4C8D0', gold: '#DDB930',
};

const TIER_META = {
  silver: { label: 'Silver', color: T.silver, next: 'Gold' },
  gold:   { label: 'Gold',   color: T.gold,   next: 'Platinum' },
};

const fmtTime = (ms) => {
  const d = Math.floor((Date.now() - ms) / 3600e3);
  if (d < 1) return 'just now';
  if (d < 24) return `${d}h ago`;
  const days = Math.floor(d / 24);
  return days === 1 ? 'yesterday' : `${days}d ago`;
};

function WorkoutRow({ w, unit, density }) {
  const weight = unit === 'kg' ? Math.round(w.weight / 2.205) : w.weight;
  const compact = density === 'compact';
  return (
    <View style={[styles.row, compact && styles.rowCompact]}>
      {w.pr && <View style={styles.prBar} />}
      <View style={{ flex: 1, minWidth: 0 }}>
        <View style={styles.rowNameLine}>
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

function TierCard({ onPress }) {
  return (
    <TouchableOpacity style={styles.tierCard} onPress={onPress} activeOpacity={0.8}>
      {/* Glow */}
      <View style={styles.tierGlow} />
      {/* Medal */}
      <View style={[styles.medal, { backgroundColor: T.silver }]}>
        <Text style={styles.medalLetter}>S</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.tierRank}>Silver · #6</Text>
        <Text style={styles.tierSub}>240 pts to Gold</Text>
        <View style={styles.tierTrack}>
          <View style={[styles.tierFill, { width: '74%', backgroundColor: T.silver }]} />
        </View>
      </View>
      <Text style={styles.chevron}>›</Text>
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const { workouts, openLogger, unit, density } = useApp();
  const todayCount = workouts.filter(w => Date.now() - w.at < 24 * 3600e3).length;
  const cal = 1420, calGoal = 2400;
  const protein = 142, proteinGoal = 180;
  const streak = 12;
  const compact = density === 'compact';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerDay}>Monday · Apr 20</Text>
            <Text style={styles.headerTitle}>Good afternoon</Text>
          </View>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>Y</Text>
          </View>
        </View>

        {/* Hero stat card */}
        <View style={styles.heroCard}>
          {/* Ambient glow */}
          <View style={styles.heroGlow} />
          {/* Top row */}
          <View style={styles.heroTop}>
            <Text style={styles.heroLabel}>Today</Text>
            <View style={styles.streakPill}>
              <Text style={styles.streakText}>🔥 {streak} day streak</Text>
            </View>
          </View>
          {/* Stats grid */}
          <View style={styles.heroGrid}>
            <View>
              <Text style={styles.heroStatBig}>
                <Text style={{ color: T.lime }}>{todayCount}</Text>
                <Text style={styles.heroStatMax}>/3</Text>
              </Text>
              <Text style={styles.heroStatLabel}>workouts logged</Text>
            </View>
            <View>
              <Text style={styles.heroStatBig}>
                {(cal / 1000).toFixed(1)}k
                <Text style={styles.heroStatMax}>/{(calGoal / 1000).toFixed(1)}k</Text>
              </Text>
              <Text style={styles.heroStatLabel}>calories</Text>
            </View>
          </View>
          {/* Protein bar */}
          <View style={{ marginTop: 14 }}>
            <View style={styles.proteinHeader}>
              <Text style={styles.proteinLabel}>Protein</Text>
              <Text style={styles.proteinValue}>{protein}g / {proteinGoal}g</Text>
            </View>
            <View style={styles.proteinTrack}>
              <View style={[styles.proteinFill, { width: `${(protein / proteinGoal) * 100}%` }]} />
            </View>
          </View>
        </View>

        {/* Log Workout CTA */}
        <TouchableOpacity style={styles.ctaBtn} onPress={openLogger} activeOpacity={0.85}>
          <Text style={styles.ctaBtnText}>+ Log Workout</Text>
        </TouchableOpacity>

        {/* Recent workouts */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent workouts</Text>
          <Text style={styles.seeAll}>See all</Text>
        </View>
        <View style={{ gap: compact ? 4 : 8, marginBottom: 24 }}>
          {workouts.slice(0, 4).map(w => (
            <WorkoutRow key={w.id} w={w} unit={unit || 'lbs'} density={density} />
          ))}
        </View>

        {/* Your rank */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your rank</Text>
          <Text style={styles.seeAllMag}>Leaderboard ›</Text>
        </View>
        <TierCard />

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0A0A0B' },
  scroll: { flex: 1, paddingHorizontal: 16 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginTop: 16, marginBottom: 20,
  },
  headerDay: {
    fontSize: 13, color: T.text3, fontWeight: '500',
    letterSpacing: 0.3, textTransform: 'uppercase',
  },
  headerTitle: { fontSize: 28, fontWeight: '700', color: T.text, letterSpacing: -0.8, marginTop: 2 },
  avatar: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: T.bg3, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: T.line2,
  },
  avatarText: { color: T.text2, fontWeight: '600', fontSize: 15 },

  heroCard: {
    backgroundColor: T.bg2, borderRadius: 24, padding: 18,
    borderWidth: 1, borderColor: T.line, marginBottom: 12,
    overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute', top: -60, right: -60,
    width: 180, height: 180, borderRadius: 90,
    backgroundColor: 'rgba(186,255,41,0.08)',
  },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  heroLabel: { fontSize: 12, color: T.text2, fontWeight: '600', letterSpacing: 0.4, textTransform: 'uppercase' },
  streakPill: {
    backgroundColor: T.limeDim, borderRadius: 999,
    paddingHorizontal: 10, paddingVertical: 4,
    borderWidth: 1, borderColor: 'rgba(186,255,41,0.25)',
  },
  streakText: { fontSize: 12, color: T.lime, fontWeight: '600' },
  heroGrid: { flexDirection: 'row', gap: 20 },
  heroStatBig: { fontSize: 36, fontWeight: '600', color: T.text, letterSpacing: -1.5, lineHeight: 40 },
  heroStatMax: { fontSize: 18, color: T.text3, fontWeight: '400' },
  heroStatLabel: { fontSize: 12, color: T.text2, marginTop: 6 },
  proteinHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  proteinLabel: { fontSize: 12, color: T.text2 },
  proteinValue: { fontSize: 12, color: T.text },
  proteinTrack: { height: 6, backgroundColor: T.bg3, borderRadius: 3, overflow: 'hidden' },
  proteinFill: { height: 6, backgroundColor: T.lime, borderRadius: 3 },

  ctaBtn: {
    width: '100%', padding: 16, marginBottom: 24,
    backgroundColor: T.lime, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
  },
  ctaBtnText: { color: '#000', fontSize: 16, fontWeight: '700', letterSpacing: -0.2 },

  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'baseline', marginBottom: 10,
  },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: T.text, letterSpacing: -0.3 },
  seeAll: { fontSize: 13, color: T.text2 },
  seeAllMag: { fontSize: 13, color: T.mag, fontWeight: '600' },

  row: {
    backgroundColor: T.bg2, borderRadius: 16,
    padding: 14, borderWidth: 1, borderColor: T.line,
    flexDirection: 'row', alignItems: 'center', gap: 12,
    overflow: 'hidden',
  },
  rowCompact: { paddingVertical: 10, paddingHorizontal: 14 },
  prBar: {
    position: 'absolute', left: 0, top: 0, bottom: 0, width: 3,
    backgroundColor: T.lime,
  },
  rowNameLine: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 3 },
  rowExercise: { fontSize: 15, fontWeight: '600', color: T.text, letterSpacing: -0.2, flex: 1 },
  prBadge: {
    backgroundColor: T.limeDim, borderRadius: 999,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  prBadgeText: { fontSize: 10, color: T.lime, fontWeight: '600' },
  rowMeta: { fontSize: 12, color: T.text2, fontFamily: 'monospace', letterSpacing: -0.2 },
  rowTime: { fontSize: 11, color: T.text3, textAlign: 'right', flexShrink: 0 },

  tierCard: {
    backgroundColor: T.bg2, borderRadius: 22,
    borderWidth: 1, borderColor: T.line, padding: 16,
    flexDirection: 'row', alignItems: 'center', gap: 14,
    overflow: 'hidden',
  },
  tierGlow: {
    position: 'absolute', top: -40, left: -30,
    width: 120, height: 120, borderRadius: 60,
    backgroundColor: 'rgba(196,200,208,0.08)',
  },
  medal: {
    width: 52, height: 52, borderRadius: 26,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  medalLetter: { fontSize: 22, fontWeight: '800', color: '#000' },
  tierRank: { fontSize: 18, fontWeight: '700', color: T.text, letterSpacing: -0.3 },
  tierSub: { fontSize: 12, color: T.text2, marginTop: 2 },
  tierTrack: { height: 4, backgroundColor: T.bg3, borderRadius: 2, overflow: 'hidden', marginTop: 8 },
  tierFill: { height: 4, borderRadius: 2 },
  chevron: { fontSize: 22, color: T.text3, fontWeight: '300' },
});
