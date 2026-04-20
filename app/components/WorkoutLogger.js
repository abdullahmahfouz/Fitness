import { useState, useEffect, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Modal, Animated, ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';

const T = {
  bg: '#0A0A0B', bg2: '#141416', bg3: '#1C1C20',
  line: 'rgba(255,255,255,0.08)', line2: 'rgba(255,255,255,0.14)',
  text: '#FAFAFA', text2: 'rgba(255,255,255,0.62)', text3: 'rgba(255,255,255,0.38)',
  lime: '#BAFF29', limeDim: 'rgba(186,255,41,0.15)',
};

const EXERCISE_SUGGEST = [
  'Back Squat','Front Squat','Bench Press','Incline Bench','Deadlift','Romanian Deadlift',
  'Barbell Row','Pull-up','Overhead Press','Push Press','Dumbbell Curl','Lat Pulldown',
  'Leg Press','Hip Thrust','Dumbbell Bench','Close-Grip Bench','T-Bar Row','Face Pull',
];

function NumStepper({ value, onChange }) {
  const n = Number(value) || 0;
  return (
    <View style={styles.stepper}>
      <TouchableOpacity
        style={styles.stepperBtn}
        onPress={() => onChange(String(Math.max(0, n - 1)))}
        activeOpacity={0.7}
      >
        <Text style={styles.stepperBtnText}>−</Text>
      </TouchableOpacity>
      <TextInput
        value={value}
        onChangeText={v => onChange(v.replace(/\D/g, ''))}
        placeholder="0"
        placeholderTextColor={T.text3}
        keyboardType="number-pad"
        style={styles.stepperInput}
        textAlign="center"
      />
      <TouchableOpacity
        style={styles.stepperBtn}
        onPress={() => onChange(String(n + 1))}
        activeOpacity={0.7}
      >
        <Text style={styles.stepperBtnText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function WorkoutLogger({ open, onClose, onSave, unit }) {
  const [exercise, setExercise] = useState('');
  const [weight, setWeight] = useState('');
  const [sets, setSets] = useState('');
  const [reps, setReps] = useState('');
  const [notes, setNotes] = useState('');
  const [showSuggest, setShowSuggest] = useState(false);

  const slideAnim = useRef(new Animated.Value(600)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (open) {
      setExercise(''); setWeight(''); setSets(''); setReps(''); setNotes('');
      Animated.parallel([
        Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, damping: 20, stiffness: 200 }),
        Animated.timing(backdropAnim, { toValue: 1, duration: 220, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.spring(slideAnim, { toValue: 600, useNativeDriver: true, damping: 20, stiffness: 200 }),
        Animated.timing(backdropAnim, { toValue: 0, duration: 180, useNativeDriver: true }),
      ]).start();
    }
  }, [open]);

  const suggestions = exercise.length > 0
    ? EXERCISE_SUGGEST.filter(e => e.toLowerCase().includes(exercise.toLowerCase())).slice(0, 5)
    : EXERCISE_SUGGEST.slice(0, 6);

  const canSave = !!(exercise && weight && sets && reps);
  const vol = canSave ? Number(weight) * Number(sets) * Number(reps) : 0;
  const u = unit || 'lbs';

  const handleSave = () => {
    if (canSave) {
      onSave({ exercise, weight: Number(weight), sets: Number(sets), reps: Number(reps), notes, unit: u });
    }
  };

  return (
    <Modal transparent visible animationType="none" onRequestClose={onClose}>
      {/* Backdrop */}
      <Animated.View
        style={[styles.backdrop, { opacity: backdropAnim }]}
        pointerEvents={open ? 'auto' : 'none'}
      >
        <TouchableOpacity style={{ flex: 1 }} onPress={onClose} activeOpacity={1} />
      </Animated.View>

      {/* Sheet */}
      <KeyboardAvoidingView
        style={styles.sheetWrap}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        pointerEvents="box-none"
      >
        <Animated.View style={[styles.sheet, { transform: [{ translateY: slideAnim }] }]}>
          {/* Handle */}
          <View style={styles.handleWrap}>
            <View style={styles.handle} />
          </View>

          {/* Header */}
          <View style={styles.sheetHeader}>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.75}>
              <Text style={styles.closeBtnText}>✕</Text>
            </TouchableOpacity>
            <Text style={styles.sheetTitle}>New set</Text>
            <View style={{ width: 36 }} />
          </View>

          <ScrollView style={styles.sheetBody} keyboardShouldPersistTaps="handled">
            {/* Exercise */}
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Exercise</Text>
              <TextInput
                value={exercise}
                onChangeText={v => { setExercise(v); setShowSuggest(true); }}
                onFocus={() => setShowSuggest(true)}
                placeholder="Back Squat"
                placeholderTextColor={T.text3}
                style={styles.input}
              />
              {showSuggest && suggestions.length > 0 && (
                <View style={styles.chips}>
                  {suggestions.map(s => (
                    <TouchableOpacity
                      key={s}
                      style={styles.chip}
                      onPress={() => { setExercise(s); setShowSuggest(false); }}
                      activeOpacity={0.75}
                    >
                      <Text style={styles.chipText}>{s}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* Weight */}
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Weight ({u})</Text>
              <View style={styles.weightRow}>
                <TextInput
                  value={weight}
                  onChangeText={v => setWeight(v.replace(/[^\d.]/g, ''))}
                  placeholder="0"
                  placeholderTextColor={T.text3}
                  keyboardType="decimal-pad"
                  style={[styles.input, styles.weightInput]}
                />
                <View style={styles.stepBtns}>
                  {[-5, +5, +10, +25].map(d => (
                    <TouchableOpacity
                      key={d}
                      style={styles.stepBtn}
                      onPress={() => setWeight(String(Math.max(0, (Number(weight) || 0) + d)))}
                      activeOpacity={0.75}
                    >
                      <Text style={styles.stepBtnText}>{d > 0 ? `+${d}` : d}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>

            {/* Sets / Reps */}
            <View style={styles.setsRepsRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Sets</Text>
                <NumStepper value={sets} onChange={setSets} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Reps</Text>
                <NumStepper value={reps} onChange={setReps} />
              </View>
            </View>

            {/* Notes */}
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>
                Notes <Text style={{ color: T.text3, textTransform: 'none', fontWeight: '400' }}>(optional)</Text>
              </Text>
              <TextInput
                value={notes}
                onChangeText={setNotes}
                placeholder="Felt strong, form was clean…"
                placeholderTextColor={T.text3}
                multiline
                numberOfLines={3}
                style={[styles.input, { minHeight: 70, textAlignVertical: 'top' }]}
              />
            </View>

            {/* Volume preview */}
            {canSave && (
              <View style={styles.volPreview}>
                <View>
                  <Text style={styles.volLabel}>Total volume</Text>
                  <Text style={styles.volValue}>{vol.toLocaleString()} {u}</Text>
                </View>
                <Text style={styles.volFormula}>
                  {weight}{u} × {sets} × {reps}
                </Text>
              </View>
            )}

            <View style={{ height: 20 }} />
          </ScrollView>

          {/* Footer */}
          <View style={styles.sheetFooter}>
            <TouchableOpacity
              style={[styles.saveBtn, canSave && styles.saveBtnActive]}
              onPress={handleSave}
              disabled={!canSave}
              activeOpacity={0.85}
            >
              <Text style={[styles.saveBtnText, canSave && styles.saveBtnTextActive]}>
                Save set
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  sheetWrap: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: T.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28,
    borderWidth: 1, borderBottomWidth: 0, borderColor: T.line2,
    maxHeight: '92%',
  },
  handleWrap: { alignItems: 'center', paddingTop: 8 },
  handle: { width: 36, height: 4, borderRadius: 2, backgroundColor: T.line2 },
  sheetHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 12,
  },
  closeBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: T.bg2, borderWidth: 1, borderColor: T.line,
    alignItems: 'center', justifyContent: 'center',
  },
  closeBtnText: { color: T.text, fontSize: 14 },
  sheetTitle: { fontSize: 16, fontWeight: '700', color: T.text, letterSpacing: -0.2 },
  sheetBody: { paddingHorizontal: 20, paddingTop: 8 },
  field: { marginBottom: 20 },
  fieldLabel: {
    fontSize: 11, color: T.text2, fontWeight: '600',
    textTransform: 'uppercase', letterSpacing: 0.4, marginBottom: 8,
  },
  input: {
    backgroundColor: T.bg2, borderRadius: 12,
    borderWidth: 1, borderColor: T.line,
    paddingHorizontal: 14, paddingVertical: 12,
    color: T.text, fontSize: 16, letterSpacing: -0.2,
  },
  weightRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  weightInput: { flex: 1, fontSize: 28, fontWeight: '600', fontFamily: 'monospace', letterSpacing: -1 },
  stepBtns: { flexDirection: 'row', gap: 6 },
  stepBtn: {
    backgroundColor: T.bg2, borderWidth: 1, borderColor: T.line,
    borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8, minWidth: 40,
    alignItems: 'center',
  },
  stepBtnText: { color: T.text, fontSize: 13, fontWeight: '600', fontFamily: 'monospace' },
  setsRepsRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  stepper: {
    flexDirection: 'row', backgroundColor: T.bg2,
    borderRadius: 12, borderWidth: 1, borderColor: T.line, overflow: 'hidden',
  },
  stepperBtn: {
    width: 44, height: 48, alignItems: 'center', justifyContent: 'center',
  },
  stepperBtnText: { color: T.text, fontSize: 22, fontWeight: '400' },
  stepperInput: {
    flex: 1, color: T.text, fontSize: 22, fontWeight: '600',
    fontFamily: 'monospace', paddingVertical: 10,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  chip: {
    backgroundColor: T.bg2, borderRadius: 999, borderWidth: 1, borderColor: T.line,
    paddingHorizontal: 12, paddingVertical: 6,
  },
  chipText: { color: T.text2, fontSize: 12, fontWeight: '500' },
  volPreview: {
    backgroundColor: T.limeDim, borderRadius: 14,
    borderWidth: 1, borderColor: 'rgba(186,255,41,0.35)',
    padding: 14, marginBottom: 16,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  volLabel: {
    fontSize: 11, color: T.text2, textTransform: 'uppercase',
    letterSpacing: 0.3, fontWeight: '600',
  },
  volValue: {
    fontSize: 24, fontWeight: '600', color: T.lime,
    fontFamily: 'monospace', letterSpacing: -0.8,
  },
  volFormula: { fontSize: 12, color: T.text2, textAlign: 'right' },
  sheetFooter: {
    paddingHorizontal: 20, paddingTop: 12, paddingBottom: 34,
    borderTopWidth: 1, borderTopColor: T.line,
  },
  saveBtn: {
    backgroundColor: T.bg3, borderRadius: 14, padding: 15, alignItems: 'center',
  },
  saveBtnActive: { backgroundColor: T.lime },
  saveBtnText: { fontSize: 16, fontWeight: '700', letterSpacing: -0.2, color: T.text3 },
  saveBtnTextActive: { color: '#000' },
});
