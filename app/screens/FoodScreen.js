import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const T = {
  bg: '#0A0A0B', bg2: '#141416', bg3: '#1C1C20',
  line: 'rgba(255,255,255,0.08)', line2: 'rgba(255,255,255,0.14)',
  text: '#FAFAFA', text2: 'rgba(255,255,255,0.62)', text3: 'rgba(255,255,255,0.38)',
  lime: '#BAFF29', limeDim: 'rgba(186,255,41,0.15)',
  mag: '#D946EF',  gold: '#DDB930',
};

const CAL = 1420, CAL_GOAL = 2400;
const PROTEIN = 142, CARBS = 168, FAT = 48;
const P_GOAL = 180, C_GOAL = 240, F_GOAL = 70;

const MEALS = [
  { name: 'Greek yogurt + berries',  at: '8:14 AM',  cal: 320, p: 28, c: 38, f: 6 },
  { name: 'Grilled chicken bowl',    at: '12:40 PM', cal: 580, p: 52, c: 62, f: 14 },
  { name: 'Protein shake',           at: '3:15 PM',  cal: 220, p: 40, c: 8,  f: 3 },
  { name: 'Almonds',                 at: '4:50 PM',  cal: 300, p: 10, c: 10, f: 25 },
];

function CalRing({ value, goal }) {
  const pct = Math.min(1, value / goal);
  // Simulate ring with two nested circles and a clipping trick using Views
  const SIZE = 96;
  const THICK = 8;
  const remaining = goal - value;
  return (
    <View style={{ width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' }}>
      {/* Background circle */}
      <View style={{
        position: 'absolute', width: SIZE, height: SIZE, borderRadius: SIZE / 2,
        borderWidth: THICK, borderColor: T.bg3,
      }} />
      {/* Progress arc - simulated with a colored border on partial circle */}
      <View style={{
        position: 'absolute', width: SIZE, height: SIZE, borderRadius: SIZE / 2,
        borderWidth: THICK,
        borderTopColor: T.lime,
        borderRightColor: pct > 0.25 ? T.lime : 'transparent',
        borderBottomColor: pct > 0.5 ? T.lime : 'transparent',
        borderLeftColor: pct > 0.75 ? T.lime : 'transparent',
        transform: [{ rotate: '-90deg' }],
      }} />
      <View style={{ alignItems: 'center' }}>
        <Text style={{ fontFamily: 'monospace', fontSize: 20, fontWeight: '700', color: T.text, letterSpacing: -0.8 }}>
          {value}
        </Text>
        <Text style={{ fontSize: 9, color: T.text3, textTransform: 'uppercase', letterSpacing: 0.4, fontWeight: '600' }}>
          kcal
        </Text>
      </View>
    </View>
  );
}

function MacroBar({ label, value, goal, color }) {
  const pct = Math.min(100, (value / goal) * 100);
  return (
    <View style={{ flex: 1 }}>
      <Text style={styles.macroLabel}>{label}</Text>
      <Text style={styles.macroValue}>
        <Text style={{ color: T.text }}>{value}</Text>
        <Text style={{ color: T.text3, fontSize: 11 }}>/{goal}g</Text>
      </Text>
      <View style={styles.macroTrack}>
        <View style={[styles.macroFill, { width: `${pct}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

export default function FoodScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerSub}>Today · Apr 20</Text>
          <Text style={styles.headerTitle}>Nutrition</Text>
        </View>

        {/* Calorie ring card */}
        <View style={styles.calCard}>
          <View style={styles.calGlow} />
          <CalRing value={CAL} goal={CAL_GOAL} />
          <View style={{ flex: 1 }}>
            <Text style={styles.calRemLabel}>Remaining</Text>
            <Text style={styles.calRemValue}>{(CAL_GOAL - CAL).toLocaleString()}</Text>
            <Text style={styles.calGoalText}>of {CAL_GOAL.toLocaleString()} kcal</Text>
          </View>
        </View>

        {/* Macros */}
        <View style={styles.macrosCard}>
          <MacroBar label="Protein" value={PROTEIN} goal={P_GOAL} color={T.lime} />
          <View style={styles.macroDivider} />
          <MacroBar label="Carbs" value={CARBS} goal={C_GOAL} color={T.mag} />
          <View style={styles.macroDivider} />
          <MacroBar label="Fat" value={FAT} goal={F_GOAL} color={T.gold} />
        </View>

        {/* Search */}
        <TouchableOpacity style={styles.searchBtn} activeOpacity={0.75}>
          <Text style={styles.searchIcon}>⊕</Text>
          <Text style={styles.searchText}>Find food…</Text>
        </TouchableOpacity>

        {/* Meals */}
        <Text style={styles.sectionTitle}>Logged today</Text>
        <View style={{ gap: 8 }}>
          {MEALS.map(m => (
            <View key={m.name} style={styles.mealRow}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.mealName} numberOfLines={1}>{m.name}</Text>
                <Text style={styles.mealMeta}>
                  {m.at} · P{m.p} · C{m.c} · F{m.f}
                </Text>
              </View>
              <Text style={styles.mealCal}>{m.cal}</Text>
            </View>
          ))}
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

  calCard: {
    backgroundColor: T.bg2, borderRadius: 24, padding: 20,
    borderWidth: 1, borderColor: T.line, marginBottom: 12,
    flexDirection: 'row', alignItems: 'center', gap: 18,
    overflow: 'hidden',
  },
  calGlow: {
    position: 'absolute', top: -40, right: -40,
    width: 160, height: 160, borderRadius: 80,
    backgroundColor: 'rgba(186,255,41,0.07)',
  },
  calRemLabel: {
    fontSize: 11, color: T.text3, textTransform: 'uppercase',
    letterSpacing: 0.4, fontWeight: '600',
  },
  calRemValue: {
    fontSize: 28, fontWeight: '700', color: T.text,
    letterSpacing: -1, fontFamily: 'monospace',
  },
  calGoalText: { fontSize: 11, color: T.text2, marginTop: 2 },

  macrosCard: {
    backgroundColor: T.bg2, borderRadius: 20, padding: 16,
    borderWidth: 1, borderColor: T.line, marginBottom: 20,
    flexDirection: 'row', gap: 0,
  },
  macroDivider: { width: 1, backgroundColor: T.line, marginHorizontal: 14 },
  macroLabel: {
    fontSize: 11, color: T.text3, textTransform: 'uppercase',
    letterSpacing: 0.4, fontWeight: '600',
  },
  macroValue: { fontSize: 16, fontWeight: '700', letterSpacing: -0.4, marginTop: 2, color: T.text },
  macroTrack: { height: 4, backgroundColor: T.bg3, borderRadius: 2, overflow: 'hidden', marginTop: 6 },
  macroFill: { height: 4, borderRadius: 2 },

  searchBtn: {
    backgroundColor: T.bg2, borderRadius: 14, padding: 14,
    borderWidth: 1, borderColor: T.line, marginBottom: 20,
    flexDirection: 'row', alignItems: 'center', gap: 10,
  },
  searchIcon: { fontSize: 16, color: T.text3 },
  searchText: { fontSize: 14, color: T.text2 },

  sectionTitle: { fontSize: 16, fontWeight: '700', color: T.text, letterSpacing: -0.3, marginBottom: 10 },

  mealRow: {
    backgroundColor: T.bg2, borderRadius: 16, padding: 12,
    borderWidth: 1, borderColor: T.line,
    flexDirection: 'row', alignItems: 'center', gap: 12,
  },
  mealName: { fontSize: 14, fontWeight: '600', color: T.text },
  mealMeta: { fontSize: 11, color: T.text3, marginTop: 2, fontFamily: 'monospace' },
  mealCal: { fontSize: 14, fontWeight: '700', color: T.text, fontFamily: 'monospace' },
});
