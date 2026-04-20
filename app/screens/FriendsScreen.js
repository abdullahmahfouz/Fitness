import { useState, useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const T = {
  bg: '#0A0A0B', bg2: '#141416', bg3: '#1C1C20',
  line: 'rgba(255,255,255,0.08)', line2: 'rgba(255,255,255,0.14)',
  text: '#FAFAFA', text2: 'rgba(255,255,255,0.62)', text3: 'rgba(255,255,255,0.38)',
  lime: '#BAFF29', limeDim: 'rgba(186,255,41,0.15)',
  mag: '#D946EF',  magDim: 'rgba(217,70,239,0.15)',
  gold: '#DDB930', bronze: '#C07838', silver: '#C4C8D0', plat: '#C0E4F0',
};

const TIER_META = {
  bronze:   { label: 'Bronze',   color: T.bronze },
  silver:   { label: 'Silver',   color: T.silver, next: 'Gold',     needed: 2500 },
  gold:     { label: 'Gold',     color: T.gold,   next: 'Platinum', needed: 5000 },
  platinum: { label: 'Platinum', color: T.plat },
};

const LEADERBOARD = [
  { name: 'Jordan Reyes', user: '@jreyes', vol: 184320, streak: 42, tier: 'platinum', you: false },
  { name: 'Alex Tran',    user: '@atran',  vol: 172480, streak: 28, tier: 'gold',     you: false },
  { name: 'Casey Park',   user: '@caseyp', vol: 161200, streak: 35, tier: 'gold',     you: false },
  { name: 'Morgan Singh', user: '@msingh', vol: 148760, streak: 19, tier: 'gold',     you: false },
  { name: 'Riley Chen',   user: '@rileyc', vol: 142050, streak: 22, tier: 'silver',   you: false },
  { name: 'You',          user: '@you',    vol: 138200, streak: 12, tier: 'silver',   you: true  },
  { name: 'Sam Iwasaki',  user: '@samwi',  vol: 128440, streak: 14, tier: 'silver',   you: false },
  { name: 'Drew Okafor',  user: '@drewo',  vol: 119880, streak:  9, tier: 'silver',   you: false },
  { name: 'Blake Novak',  user: '@bnovak', vol: 108200, streak:  7, tier: 'bronze',   you: false },
  { name: 'Quinn Alvarez',user: '@quinna', vol:  95300, streak:  4, tier: 'bronze',   you: false },
];

const fmtVol = (n) => n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);

function Avatar({ name, size = 36 }) {
  const initials = name.split(' ').map(s => s[0]).slice(0, 2).join('').toUpperCase();
  const hue = (name.charCodeAt(0) * 37) % 360;
  const colors = ['#E05545', '#D946EF', '#DDB930', '#C07838', '#BAFF29', '#44AAFF'];
  const bg = colors[name.charCodeAt(0) % colors.length];
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: bg + '33', borderColor: bg + '66' }]}>
      <Text style={[styles.avatarText, { fontSize: size * 0.38, color: bg }]}>{initials}</Text>
    </View>
  );
}

function TierMedal({ tier, size = 44 }) {
  const color = TIER_META[tier]?.color ?? T.silver;
  const letter = tier[0].toUpperCase();
  return (
    <View style={[styles.medal, { width: size, height: size, borderRadius: size / 2, backgroundColor: color }]}>
      <Text style={[styles.medalText, { fontSize: size * 0.42 }]}>{letter}</Text>
    </View>
  );
}

function YourTierCard({ you, above }) {
  if (!you) return null;
  const meta = TIER_META[you.tier];
  const pts = 1980;
  const pct = meta.needed ? (pts / meta.needed) * 100 : 100;
  return (
    <View style={styles.tierCard}>
      <View style={[styles.tierGlow, { backgroundColor: meta.color + '18' }]} />
      <View style={styles.tierCardTop}>
        <TierMedal tier={you.tier} size={56} />
        <View style={{ flex: 1 }}>
          <Text style={styles.tierSmall}>Your tier</Text>
          <Text style={[styles.tierName, { color: meta.color }]}>{meta.label}</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={styles.tierRank}>#6</Text>
          <Text style={styles.tierRankSub}>of {LEADERBOARD.length}</Text>
        </View>
      </View>
      {meta.next && (
        <View style={{ marginTop: 12 }}>
          <View style={styles.tierProgressHeader}>
            <Text style={styles.tierProgressLabel}>{meta.needed - pts} pts to {meta.next}</Text>
            <Text style={styles.tierProgressVal}>{pts} / {meta.needed}</Text>
          </View>
          <View style={styles.tierTrack}>
            <View style={[styles.tierFill, { width: `${pct}%`, backgroundColor: meta.color }]} />
          </View>
        </View>
      )}
      {above && (
        <View style={styles.passCard}>
          <Avatar name={above.name} size={22} />
          <Text style={styles.passText}>
            Pass <Text style={{ color: T.text, fontWeight: '700' }}>{above.name}</Text>
            {'  '}
            <Text style={{ color: T.lime, fontFamily: 'monospace' }}>+{fmtVol(above.vol - 138200)} vol</Text>
          </Text>
        </View>
      )}
    </View>
  );
}

function PodiumCard({ user, rank, score, h, crown }) {
  const meta = TIER_META[user.tier];
  return (
    <View style={styles.podiumItem}>
      <View style={{ position: 'relative', marginBottom: 6, alignItems: 'center' }}>
        {crown && (
          <Text style={styles.crown}>♛</Text>
        )}
        <Avatar name={user.name} size={44} />
        <View style={[styles.podiumRankBadge, { backgroundColor: meta.color }]}>
          <Text style={styles.podiumRankBadgeText}>{rank}</Text>
        </View>
      </View>
      <Text style={styles.podiumName} numberOfLines={1}>{user.name.split(' ')[0]}</Text>
      <Text style={styles.podiumUser}>{user.user}</Text>
      <View style={[styles.podiumBar, { height: h, borderTopColor: meta.color }]}>
        <Text style={styles.podiumScore}>{score}</Text>
        <Text style={styles.podiumScoreLabel}>vol</Text>
      </View>
    </View>
  );
}

function RankRow({ u, rank, score }) {
  const meta = TIER_META[u.tier];
  return (
    <View style={[styles.rankRow, u.you && styles.rankRowYou]}>
      <Text style={[styles.rankNum, u.you && { color: T.mag }]}>{rank}</Text>
      <Avatar name={u.name} size={34} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text style={styles.rankName} numberOfLines={1}>{u.name}</Text>
          {u.you && (
            <View style={styles.youBadge}>
              <Text style={styles.youBadgeText}>YOU</Text>
            </View>
          )}
        </View>
        <Text style={styles.rankMeta}>{u.user} · {u.streak}d streak</Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={styles.rankScore}>{score}</Text>
        <Text style={[styles.rankTier, { color: meta.color }]}>{meta.label}</Text>
      </View>
    </View>
  );
}

function SegChip({ label, active, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.chip, active && styles.chipActive]}
      onPress={onPress} activeOpacity={0.75}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function FriendsScreen() {
  const [period, setPeriod] = useState('month');
  const [metric, setMetric] = useState('volume');

  const sorted = useMemo(() => {
    const copy = [...LEADERBOARD];
    if (metric === 'streak') copy.sort((a, b) => b.streak - a.streak);
    else copy.sort((a, b) => b.vol - a.vol);
    return copy;
  }, [metric]);

  const you = sorted.find(x => x.you);
  const youIdx = sorted.findIndex(x => x.you);
  const above = youIdx > 0 ? sorted[youIdx - 1] : null;
  const score = (u) => metric === 'streak' ? `${u.streak}d` : fmtVol(u.vol);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerSub}>Rankings</Text>
          <Text style={styles.headerTitle}>Leaderboard</Text>
        </View>

        {/* Tier card */}
        <YourTierCard you={you} above={above} />

        {/* Period filter */}
        <View style={styles.chipRow}>
          {[['week', 'Week'], ['month', 'Month'], ['year', 'Year']].map(([v, l]) => (
            <SegChip key={v} label={l} active={period === v} onPress={() => setPeriod(v)} />
          ))}
        </View>

        {/* Metric filter */}
        <View style={[styles.chipRow, { marginTop: 6 }]}>
          {[['volume', 'Volume'], ['streak', 'Streak']].map(([v, l]) => (
            <SegChip key={v} label={l} active={metric === v} onPress={() => setMetric(v)} />
          ))}
        </View>

        {/* Podium top 3 */}
        <View style={styles.podium}>
          <PodiumCard user={sorted[1]} rank={2} score={score(sorted[1])} h={88} />
          <PodiumCard user={sorted[0]} rank={1} score={score(sorted[0])} h={108} crown />
          <PodiumCard user={sorted[2]} rank={3} score={score(sorted[2])} h={76} />
        </View>

        {/* Rank list */}
        <View style={{ gap: 6 }}>
          {sorted.slice(3).map((u, i) => (
            <RankRow key={u.user} u={u} rank={i + 4} score={score(u)} />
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
  header: { marginTop: 16, marginBottom: 16 },
  headerSub: {
    fontSize: 13, color: T.text3, fontWeight: '500',
    letterSpacing: 0.3, textTransform: 'uppercase',
  },
  headerTitle: { fontSize: 28, fontWeight: '700', color: T.text, letterSpacing: -0.8, marginTop: 2 },

  tierCard: {
    backgroundColor: T.bg2, borderRadius: 22, borderWidth: 1, borderColor: T.line,
    padding: 16, marginBottom: 20, overflow: 'hidden',
  },
  tierGlow: {
    position: 'absolute', top: -50, right: -30,
    width: 160, height: 160, borderRadius: 80,
  },
  tierCardTop: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 0 },
  medal: { alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  medalText: { fontWeight: '800', color: '#000' },
  tierSmall: {
    fontSize: 11, color: T.text3, textTransform: 'uppercase',
    letterSpacing: 0.4, fontWeight: '600',
  },
  tierName: { fontSize: 22, fontWeight: '700', letterSpacing: -0.5 },
  tierRank: { fontSize: 22, fontWeight: '600', color: T.text, letterSpacing: -0.8 },
  tierRankSub: { fontSize: 11, color: T.text3, fontWeight: '500' },
  tierProgressHeader: {
    flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6,
  },
  tierProgressLabel: { fontSize: 12, color: T.text2 },
  tierProgressVal: { fontSize: 12, color: T.text, fontFamily: 'monospace' },
  tierTrack: { height: 8, backgroundColor: T.bg3, borderRadius: 4, overflow: 'hidden' },
  tierFill: { height: 8, borderRadius: 4 },
  passCard: {
    marginTop: 12, padding: 8, borderRadius: 10,
    backgroundColor: T.bg3, flexDirection: 'row', alignItems: 'center', gap: 8,
  },
  passText: { fontSize: 12, color: T.text2, flex: 1 },

  chipRow: { flexDirection: 'row', gap: 6, marginBottom: 8 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999,
    backgroundColor: T.bg2, borderWidth: 1, borderColor: T.line,
  },
  chipActive: { backgroundColor: T.text, borderColor: T.text },
  chipText: { fontSize: 12, fontWeight: '600', color: T.text2 },
  chipTextActive: { color: '#000' },

  podium: {
    flexDirection: 'row', gap: 8, alignItems: 'flex-end',
    marginBottom: 14, marginTop: 12,
  },
  podiumItem: { flex: 1, alignItems: 'center' },
  crown: { fontSize: 18, color: T.gold, marginBottom: -4 },
  avatar: {
    borderWidth: 2, alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  avatarText: { fontWeight: '700' },
  podiumRankBadge: {
    position: 'absolute', bottom: -4, right: -4,
    width: 20, height: 20, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: T.bg,
  },
  podiumRankBadgeText: { fontSize: 10, fontWeight: '800', color: '#000' },
  podiumName: { fontSize: 12, fontWeight: '600', color: T.text, maxWidth: 90 },
  podiumUser: { fontSize: 10, color: T.text3, marginBottom: 6 },
  podiumBar: {
    width: '100%', borderRadius: 10, borderWidth: 1, borderColor: T.line,
    backgroundColor: T.bg2, borderTopWidth: 2,
    alignItems: 'center', justifyContent: 'center', gap: 2,
  },
  podiumScore: { fontSize: 16, fontWeight: '700', color: T.text, fontFamily: 'monospace' },
  podiumScoreLabel: {
    fontSize: 9, color: T.text3, textTransform: 'uppercase',
    letterSpacing: 0.4, fontWeight: '600',
  },

  rankRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 10, paddingHorizontal: 14, borderRadius: 14,
    backgroundColor: T.bg2, borderWidth: 1, borderColor: T.line,
  },
  rankRowYou: { backgroundColor: 'rgba(217,70,239,0.1)', borderColor: T.mag },
  rankNum: {
    width: 24, textAlign: 'center',
    fontSize: 13, fontWeight: '600', color: T.text3, fontFamily: 'monospace',
  },
  rankName: { fontSize: 14, fontWeight: '600', color: T.text },
  rankMeta: { fontSize: 11, color: T.text3, marginTop: 1, fontFamily: 'monospace' },
  rankScore: { fontSize: 14, fontWeight: '600', color: T.text, fontFamily: 'monospace' },
  rankTier: { fontSize: 10, textTransform: 'uppercase', fontWeight: '600', letterSpacing: 0.3 },
  youBadge: {
    backgroundColor: 'rgba(217,70,239,0.18)', borderRadius: 999,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  youBadgeText: { fontSize: 10, color: T.mag, fontWeight: '600' },
});
