import { useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Modal, Animated,
} from 'react-native';

const T = {
  bg: '#0A0A0B', bg2: '#141416', bg3: '#1C1C20',
  line: 'rgba(255,255,255,0.08)',
  text: '#FAFAFA', text2: 'rgba(255,255,255,0.62)', text3: 'rgba(255,255,255,0.38)',
  lime: '#BAFF29', limeDim: 'rgba(186,255,41,0.15)',
  mag: '#D946EF', gold: '#DDB930',
};

const CONFETTI_COLORS = [T.lime, T.mag, T.gold, '#fff', '#44AAFF'];
const CONFETTI_COUNT = 16;

function ConfettiDot({ index, show }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (show) {
      anim.setValue(0);
      Animated.timing(anim, {
        toValue: 1,
        duration: 1200 + index * 60,
        delay: index * 30,
        useNativeDriver: true,
      }).start();
    }
  }, [show]);

  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [0, -80 - (index % 4) * 20] });
  const opacity = anim.interpolate({ inputRange: [0, 0.7, 1], outputRange: [0.9, 0.9, 0] });
  const translateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, ((index % 5) - 2) * 30],
  });

  const left = `${10 + (index * 53) % 80}%`;
  const top = `${20 + (index * 31) % 50}%`;
  const color = CONFETTI_COLORS[index % CONFETTI_COLORS.length];

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left, top,
        width: 7, height: 7, borderRadius: 3.5,
        backgroundColor: color,
        opacity,
        transform: [{ translateY }, { translateX }],
      }}
    />
  );
}

export default function PRCelebration({ payload, onClose }) {
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  const open = !!payload;

  useEffect(() => {
    if (open) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1, useNativeDriver: true,
          damping: 14, stiffness: 180,
        }),
        Animated.timing(opacityAnim, { toValue: 1, duration: 260, useNativeDriver: true }),
      ]).start();
    } else {
      scaleAnim.setValue(0.9);
      opacityAnim.setValue(0);
    }
  }, [open]);

  if (!payload) return null;

  const points = Math.round(payload.weight * payload.sets * payload.reps * 0.01);
  const vol = payload.weight * payload.sets * payload.reps;
  const u = payload.unit || 'lbs';

  return (
    <Modal transparent visible={open} animationType="none" onRequestClose={onClose}>
      {/* Backdrop */}
      <Animated.View style={[styles.backdrop, { opacity: opacityAnim }]}>
        <TouchableOpacity style={{ flex: 1 }} onPress={onClose} activeOpacity={1} />
      </Animated.View>

      {/* Confetti */}
      {Array.from({ length: CONFETTI_COUNT }).map((_, i) => (
        <ConfettiDot key={i} index={i} show={open} />
      ))}

      {/* Modal card */}
      <Animated.View
        style={[
          styles.cardWrap,
          { opacity: opacityAnim, transform: [{ scale: scaleAnim }] },
        ]}
        pointerEvents="box-none"
      >
        <View style={styles.card}>
          {/* Trophy */}
          <View style={styles.trophyWrap}>
            <Text style={styles.trophyIcon}>🏆</Text>
          </View>

          <Text style={styles.prLabel}>NEW PR!</Text>
          <Text style={styles.exercise}>{payload.exercise}</Text>

          <Text style={styles.weight}>{payload.weight}{u}</Text>
          <Text style={styles.detail}>
            {payload.sets}×{payload.reps} · {vol.toLocaleString()} vol
          </Text>

          <View style={styles.pointsBadge}>
            <Text style={styles.pointsText}>+{points} tier points earned</Text>
          </View>

          <TouchableOpacity style={styles.shareBtn} onPress={onClose} activeOpacity={0.85}>
            <Text style={styles.shareBtnText}>Share to feed</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.dismissBtn} onPress={onClose} activeOpacity={0.7}>
            <Text style={styles.dismissBtnText}>Keep going</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  cardWrap: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    pointerEvents: 'box-none',
  },
  card: {
    backgroundColor: T.bg2,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(186,255,41,0.35)',
    padding: 32,
    paddingHorizontal: 24,
    maxWidth: 320,
    width: '100%',
    alignItems: 'center',
  },
  trophyWrap: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: T.lime,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 16,
  },
  trophyIcon: { fontSize: 32 },
  prLabel: {
    fontSize: 32, fontWeight: '800', color: T.lime,
    letterSpacing: -1, lineHeight: 36,
  },
  exercise: {
    fontSize: 13, color: T.text2, marginTop: 8,
    letterSpacing: 0.2, textTransform: 'uppercase', fontWeight: '600',
  },
  weight: {
    fontSize: 48, fontWeight: '700', color: T.text,
    letterSpacing: -1.5, marginTop: 12, fontFamily: 'monospace',
  },
  detail: { fontSize: 13, color: T.text2, marginTop: 4, fontFamily: 'monospace' },
  pointsBadge: {
    marginTop: 18, paddingHorizontal: 12, paddingVertical: 10,
    borderRadius: 12, backgroundColor: T.bg3, width: '100%', alignItems: 'center',
  },
  pointsText: { fontSize: 12, color: T.text2 },
  shareBtn: {
    marginTop: 20, width: '100%', padding: 14,
    backgroundColor: T.lime, borderRadius: 14, alignItems: 'center',
  },
  shareBtnText: { fontSize: 15, fontWeight: '700', letterSpacing: -0.2, color: '#000' },
  dismissBtn: {
    marginTop: 8, width: '100%', padding: 12, alignItems: 'center',
  },
  dismissBtnText: { fontSize: 13, fontWeight: '500', color: T.text2 },
});
