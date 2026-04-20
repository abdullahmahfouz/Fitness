import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const T = {
  bg: '#0A0A0B', bg2: '#141416', bg3: '#1C1C20',
  line: 'rgba(255,255,255,0.08)', line2: 'rgba(255,255,255,0.14)',
  text: '#FAFAFA', text2: 'rgba(255,255,255,0.62)', text3: 'rgba(255,255,255,0.38)',
  lime: '#BAFF29', limeDim: 'rgba(186,255,41,0.15)',
  mag: '#D946EF',  magDim: 'rgba(217,70,239,0.15)',
};

function LoginField({ label, value, onChange, placeholder, secureTextEntry = false, keyboardType = 'default', trailing }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.field, focused && styles.fieldFocused]}>
      <View style={{ flex: 1 }}>
        <Text style={styles.fieldLabel}>{label}</Text>
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={T.text3}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize="none"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={styles.fieldInput}
        />
      </View>
      {trailing}
    </View>
  );
}

function SSOButton({ label }) {
  return (
    <TouchableOpacity style={styles.ssoBtn} activeOpacity={0.75}>
      <Text style={styles.ssoBtnText}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function LoginScreen({ onLogin }) {
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const canSubmit = email.includes('@') && password.length >= 6 &&
    (mode === 'signin' || username.length >= 2);

  const submit = () => {
    if (!canSubmit || loading) return;
    setLoading(true);
    setTimeout(() => { setLoading(false); onLogin(); }, 900);
  };

  return (
    <View style={styles.root}>
      {/* Ambient glow top */}
      <View style={styles.glowTop} />
      {/* Ambient glow bottom */}
      <View style={styles.glowBottom} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <SafeAreaView style={{ flex: 1 }}>
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
          >
            {/* Brand */}
            <View style={styles.brand}>
              <View style={styles.logoWrap}>
                <View style={styles.logoBox}>
                  <Text style={styles.logoIcon}>⊞</Text>
                </View>
                <Text style={styles.wordmark}>LIFTOFF</Text>
              </View>
              <Text style={styles.headline}>
                {mode === 'signin' ? 'Welcome\nback.' : 'Start your\nstreak.'}
              </Text>
              <Text style={styles.subhead}>
                {mode === 'signin'
                  ? 'Log a set in 30 seconds. Climb the ranks.'
                  : 'Join 12k lifters. Log, compete, get stronger.'}
              </Text>
            </View>

            {/* Form */}
            <View style={styles.form}>
              {mode === 'signup' && (
                <LoginField
                  label="Username"
                  value={username}
                  onChange={setUsername}
                  placeholder="@username"
                />
              )}
              <LoginField
                label="Email"
                value={email}
                onChange={setEmail}
                placeholder="you@email.com"
                keyboardType="email-address"
              />
              <LoginField
                label="Password"
                value={password}
                onChange={setPassword}
                placeholder="••••••••"
                secureTextEntry={!showPw}
                trailing={
                  <TouchableOpacity onPress={() => setShowPw(s => !s)} style={{ padding: 4 }}>
                    <Text style={styles.showHide}>{showPw ? 'HIDE' : 'SHOW'}</Text>
                  </TouchableOpacity>
                }
              />
              {mode === 'signin' && (
                <TouchableOpacity style={{ alignSelf: 'flex-end', marginTop: 4 }}>
                  <Text style={styles.forgotPw}>Forgot password?</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Submit */}
            <TouchableOpacity
              style={[styles.submitBtn, canSubmit && styles.submitBtnActive]}
              onPress={submit}
              activeOpacity={0.85}
              disabled={!canSubmit}
            >
              {loading ? (
                <ActivityIndicator color="#000" size="small" />
              ) : (
                <Text style={[styles.submitText, canSubmit && styles.submitTextActive]}>
                  {mode === 'signin' ? 'Sign in →' : 'Create account →'}
                </Text>
              )}
            </TouchableOpacity>

            {/* Divider */}
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* SSO */}
            <View style={styles.ssoRow}>
              <SSOButton label="🍎  Apple" />
              <SSOButton label="G  Google" />
            </View>

            {/* Toggle */}
            <View style={styles.toggleRow}>
              <Text style={styles.toggleText}>
                {mode === 'signin' ? 'New here? ' : 'Already have an account? '}
              </Text>
              <TouchableOpacity onPress={() => setMode(m => m === 'signin' ? 'signup' : 'signin')}>
                <Text style={styles.toggleLink}>
                  {mode === 'signin' ? 'Create an account' : 'Sign in'}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: T.bg },
  glowTop: {
    position: 'absolute', top: -160, alignSelf: 'center',
    width: 400, height: 400, borderRadius: 200,
    backgroundColor: 'rgba(186,255,41,0.06)',
  },
  glowBottom: {
    position: 'absolute', bottom: -200, right: -100,
    width: 400, height: 400, borderRadius: 200,
    backgroundColor: 'rgba(217,70,239,0.05)',
  },
  scroll: { paddingHorizontal: 28, paddingTop: 60, paddingBottom: 40 },
  brand: { marginBottom: 40 },
  logoWrap: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 32 },
  logoBox: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: T.lime,
    alignItems: 'center', justifyContent: 'center',
  },
  logoIcon: { fontSize: 18, color: '#000', fontWeight: '800' },
  wordmark: { fontSize: 18, fontWeight: '800', color: T.text, letterSpacing: -0.4 },
  headline: { fontSize: 40, fontWeight: '800', color: T.text, letterSpacing: -1.4, lineHeight: 46 },
  subhead: { fontSize: 15, color: T.text2, marginTop: 12, lineHeight: 22, maxWidth: 280 },
  form: { gap: 10, marginBottom: 20 },
  field: {
    backgroundColor: T.bg2, borderRadius: 14,
    borderWidth: 1, borderColor: T.line,
    paddingHorizontal: 14, paddingVertical: 10,
    flexDirection: 'row', alignItems: 'center',
  },
  fieldFocused: { borderColor: T.lime },
  fieldLabel: {
    fontSize: 10, color: T.text3, fontWeight: '600',
    textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 2,
  },
  fieldInput: { color: T.text, fontSize: 15, letterSpacing: -0.2, padding: 0 },
  showHide: { fontSize: 10, color: T.text3, fontWeight: '600', letterSpacing: 0.3 },
  forgotPw: { fontSize: 12, color: T.text2 },
  submitBtn: {
    backgroundColor: T.bg3, borderRadius: 16, padding: 16,
    alignItems: 'center', justifyContent: 'center', marginBottom: 20,
  },
  submitBtnActive: {
    backgroundColor: T.lime,
  },
  submitText: { fontSize: 16, fontWeight: '700', letterSpacing: -0.2, color: T.text3 },
  submitTextActive: { color: '#000' },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  dividerLine: { flex: 1, height: 1, backgroundColor: T.line },
  dividerText: { fontSize: 11, color: T.text3, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.6 },
  ssoRow: { flexDirection: 'row', gap: 8, marginBottom: 32 },
  ssoBtn: {
    flex: 1, backgroundColor: T.bg2, borderRadius: 14,
    borderWidth: 1, borderColor: T.line,
    paddingVertical: 14, alignItems: 'center',
  },
  ssoBtnText: { color: T.text, fontSize: 14, fontWeight: '600' },
  toggleRow: { flexDirection: 'row', justifyContent: 'center' },
  toggleText: { fontSize: 13, color: T.text2 },
  toggleLink: { fontSize: 13, color: T.lime, fontWeight: '700' },
});
