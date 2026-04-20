import { createContext, useContext, useState } from 'react';
import { Modal, View, StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import LoginScreen from './screens/LoginScreen';
import WorkoutLogger from './components/WorkoutLogger';
import PRCelebration from './components/PRCelebration';

// ─── Design Tokens ────────────────────────────────────────────────────────────
export const T = {
  bg:      '#0A0A0B',
  bg2:     '#141416',
  bg3:     '#1C1C20',
  line:    'rgba(255,255,255,0.08)',
  line2:   'rgba(255,255,255,0.14)',
  text:    '#FAFAFA',
  text2:   'rgba(255,255,255,0.62)',
  text3:   'rgba(255,255,255,0.38)',
  lime:    '#BAFF29',
  limeDim: 'rgba(186,255,41,0.15)',
  mag:     '#D946EF',
  magDim:  'rgba(217,70,239,0.15)',
  gold:    '#DDB930',
  bronze:  '#C07838',
  silver:  '#C4C8D0',
  plat:    '#C0E4F0',
  red:     '#E05545',
};

// ─── Seed Data ────────────────────────────────────────────────────────────────
const SEED_WORKOUTS = [
  { id: 'w1', exercise: 'Back Squat',     weight: 315, sets: 5, reps: 5,  notes: 'Felt strong',        at: Date.now() - 2*3600e3,   pr: true  },
  { id: 'w2', exercise: 'Bench Press',    weight: 225, sets: 4, reps: 8,  notes: '',                   at: Date.now() - 2*3600e3,   pr: false },
  { id: 'w3', exercise: 'Barbell Row',    weight: 185, sets: 4, reps: 10, notes: '',                   at: Date.now() - 26*3600e3,  pr: false },
  { id: 'w4', exercise: 'Deadlift',       weight: 405, sets: 3, reps: 3,  notes: 'Grip slipped rep 3', at: Date.now() - 50*3600e3,  pr: false },
  { id: 'w5', exercise: 'Overhead Press', weight: 135, sets: 4, reps: 6,  notes: '',                   at: Date.now() - 74*3600e3,  pr: false },
];

const PR_BENCHMARKS = {
  'Back Squat': 300, 'Bench Press': 215, 'Barbell Row': 180,
  'Deadlift': 400, 'Overhead Press': 130,
};

// ─── App Context ──────────────────────────────────────────────────────────────
export const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

// ─── Tab Icon ─────────────────────────────────────────────────────────────────
function TabIcon({ symbol, label, focused }) {
  return (
    <View style={styles.tabIconWrap}>
      <View style={[styles.tabIconBg, focused && styles.tabIconBgActive]}>
        <View style={[styles.tabDot, focused && styles.tabDotActive]} />
      </View>
      <View>
        <View style={focused ? styles.tabSymbolActive : styles.tabSymbol}>
          {/* Render symbol as a shape based on tab */}
        </View>
      </View>
    </View>
  );
}

function TabBtn({ symbol, label, focused }) {
  const color = focused ? T.lime : T.text3;
  return (
    <View style={styles.tabBtn}>
      <View style={[styles.tabSymbolWrap, focused && { backgroundColor: T.limeDim, borderRadius: 10 }]}>
        <View style={[styles.tabSymbolInner, { backgroundColor: color }]} />
      </View>
      {/* Simple text-based tab icons */}
      <View />
    </View>
  );
}

// ─── Root Layout ──────────────────────────────────────────────────────────────
export default function RootLayout() {
  const [loggedIn, setLoggedIn]   = useState(false);
  const [loggerOpen, setLoggerOpen] = useState(false);
  const [prPayload, setPrPayload]   = useState(null);
  const [workouts, setWorkouts]     = useState(SEED_WORKOUTS);
  const [unit, setUnit]             = useState('lbs');
  const [density, setDensity]       = useState('comfortable');

  const openLogger = () => setLoggerOpen(true);

  const addWorkout = (data) => {
    const benchmark = PR_BENCHMARKS[data.exercise] ?? 0;
    const isPR = data.weight > benchmark;
    const newWorkout = {
      ...data,
      id: String(Date.now()),
      at: Date.now(),
      pr: isPR,
    };
    setWorkouts(prev => [newWorkout, ...prev]);
    setLoggerOpen(false);
    if (isPR) setPrPayload(newWorkout);
  };

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <AppContext.Provider value={{ workouts, openLogger, unit, setUnit, density, setDensity }}>
        <Tabs
          screenOptions={{
            headerShown: false,
            tabBarStyle: styles.tabBar,
            tabBarActiveTintColor: T.lime,
            tabBarInactiveTintColor: T.text3,
            tabBarLabelStyle: styles.tabLabel,
          }}
        >
          <Tabs.Screen
            name="index"
            options={{
              title: 'Home',
              tabBarIcon: ({ focused }) => (
                <TabIcon symbol="home" focused={focused} />
              ),
            }}
          />
          <Tabs.Screen
            name="workouts"
            options={{
              title: 'Workouts',
              tabBarIcon: ({ focused }) => (
                <TabIcon symbol="dumb" focused={focused} />
              ),
            }}
          />
          <Tabs.Screen
            name="food"
            options={{
              title: 'Food',
              tabBarIcon: ({ focused }) => (
                <TabIcon symbol="food" focused={focused} />
              ),
            }}
          />
          <Tabs.Screen
            name="friends"
            options={{
              title: 'Friends',
              tabBarIcon: ({ focused }) => (
                <TabIcon symbol="friends" focused={focused} />
              ),
            }}
          />
        </Tabs>

        {/* Login overlay */}
        <Modal visible={!loggedIn} animationType="none" statusBarTranslucent>
          <LoginScreen onLogin={() => setLoggedIn(true)} />
        </Modal>

        {/* Workout logger */}
        <WorkoutLogger
          open={loggerOpen}
          onClose={() => setLoggerOpen(false)}
          onSave={addWorkout}
          unit={unit}
        />

        {/* PR celebration */}
        <PRCelebration
          payload={prPayload}
          onClose={() => setPrPayload(null)}
        />
      </AppContext.Provider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: 'rgba(20,20,22,0.96)',
    borderTopColor: 'rgba(255,255,255,0.08)',
    borderTopWidth: 1,
    height: 72,
    paddingBottom: 10,
    paddingTop: 8,
  },
  tabLabel: {
    fontWeight: '600',
    fontSize: 10,
    letterSpacing: 0.2,
  },
  tabIconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBtn: { alignItems: 'center' },
  tabSymbolWrap: { padding: 4, marginBottom: 2 },
  tabSymbolInner: { width: 4, height: 4, borderRadius: 2 },
});
