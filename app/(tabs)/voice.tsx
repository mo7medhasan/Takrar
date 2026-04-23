import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  ScrollView,
} from 'react-native'
import { useRef, useEffect } from 'react'
import { useCounterStore } from '../../store/counterStore'
import { useVoiceRecognition } from '../../hooks/useVoiceRecognition'
import { COLORS } from './_layout'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'

export default function VoiceCounter() {
const { count, increment, reset, triggerWord, setTriggerWord } = useCounterStore()

  const pulseAnim = useRef(new Animated.Value(1)).current
  const ringAnim = useRef(new Animated.Value(0)).current
  const countBounce = useRef(new Animated.Value(1)).current
  const recordPulse = useRef(new Animated.Value(1)).current

  const bounceCount = () => {
    Animated.sequence([
      Animated.timing(countBounce, {
        toValue: 1.2,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(countBounce, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }),
    ]).start()
  }

  const {
    isListening,
    isRecording,
    transcript,
    error,
    startListening,
    stopListening,
    startRecording,
    stopRecording,
  } = useVoiceRecognition({
    triggerWord,
    onTrigger: () => {
      increment()
      bounceCount()
    },
    onWordRecorded: (word) => {
      setTriggerWord(word)
    },
  })

  // Mic pulse + ring animations
  useEffect(() => {
    if (isListening) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.15, duration: 700, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
        ])
      ).start()

      Animated.loop(
        Animated.sequence([
          Animated.timing(ringAnim, { toValue: 1, duration: 1400, useNativeDriver: true }),
          Animated.timing(ringAnim, { toValue: 0, duration: 0, useNativeDriver: true }),
        ])
      ).start()
    } else {
      pulseAnim.stopAnimation()
      ringAnim.stopAnimation()
      pulseAnim.setValue(1)
      ringAnim.setValue(0)
    }
  }, [isListening])

  // Record button pulse
  useEffect(() => {
    if (isRecording) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(recordPulse, { toValue: 1.1, duration: 500, useNativeDriver: true }),
          Animated.timing(recordPulse, { toValue: 1, duration: 500, useNativeDriver: true }),
        ])
      ).start()
    } else {
      recordPulse.stopAnimation()
      recordPulse.setValue(1)
    }
  }, [isRecording])

  const ringScale = ringAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 2.2] })
  const ringOpacity = ringAnim.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0.5, 0.15, 0] })

  return (
    <LinearGradient colors={[COLORS.bg, '#0D0D18', '#0A0A14']} style={styles.root}>
      <ScrollView style={{ flex: 1 }}>
      <View style={styles.safe}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Voice Counter</Text>
          <Text style={styles.headerSub}>
            {triggerWord ? `Trigger: "${triggerWord}"` : 'Record your trigger word first'}
          </Text>
        </View>

        {/* Count Display */}
        <View style={styles.displaySection}>
          <LinearGradient
            colors={['rgba(244,114,182,0.12)', 'rgba(124,106,246,0.08)']}
            style={styles.displayCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.displayLabel}>Voice Count</Text>
            <Animated.Text
              style={[styles.countText, { transform: [{ scale: countBounce }] }]}
              testID="voice-counter-value"
            >
              {count}
            </Animated.Text>
             {/* ← Reset button */}
  <TouchableOpacity onPress={reset} style={styles.resetBtn}>
    <Ionicons name="refresh" size={16} color={COLORS.danger} />
    <Text style={styles.resetText}>Reset</Text>
  </TouchableOpacity>
            <View style={styles.triggerChip}>
              <Ionicons name="volume-high-outline" size={12} color={COLORS.accent} />
              <Text style={styles.triggerText}>
                {triggerWord ? `Say "${triggerWord}" to increment` : 'No trigger word set'}
              </Text>
            </View>
          </LinearGradient>
        </View>

        {/* Step 1: Record trigger word */}
        <View style={styles.stepCard}>
          <View style={styles.stepHeader}>
            <View style={styles.stepBadge}>
              <Text style={styles.stepBadgeText}>1</Text>
            </View>
            <Text style={styles.stepTitle}>Set Trigger Word</Text>
            {triggerWord ? (
              <View style={styles.wordChip}>
                <Ionicons name="checkmark-circle" size={14} color={COLORS.accentGreen} />
                <Text style={styles.wordChipText}>"{triggerWord}"</Text>
              </View>
            ) : null}
          </View>

          <Animated.View style={{ transform: [{ scale: recordPulse }] }}>
            <TouchableOpacity
              testID="record-word-btn"
              style={[styles.recordBtn, isRecording && styles.recordBtnActive]}
              onPress={isRecording ? stopRecording : startRecording}
              activeOpacity={0.8}
              disabled={isListening}
            >
              <LinearGradient
                colors={isRecording ? ['#F87171', '#EF4444'] : ['rgba(244,114,182,0.2)', 'rgba(244,114,182,0.08)']}
                style={styles.recordBtnInner}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Ionicons
                  name={isRecording ? 'stop-circle' : 'mic-circle-outline'}
                  size={20}
                  color={isRecording ? '#fff' : COLORS.accent}
                />
                <Text style={[styles.recordBtnText, isRecording && { color: '#fff' }]}>
                  {isRecording ? 'Listening... Tap to stop' : triggerWord ? 'Re-record word' : 'Tap & say your word'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>

        {/* Step 2: Start counting */}
        <View style={styles.micSection}>
          <View style={styles.stepHeader}>
            <View style={styles.stepBadge}>
              <Text style={styles.stepBadgeText}>2</Text>
            </View>
            <Text style={styles.stepTitle}>Start Voice Counting</Text>
          </View>

          <View style={styles.micRow}>
            {/* Ring effect */}
            <Animated.View
              style={[styles.ring, { transform: [{ scale: ringScale }], opacity: ringOpacity }]}
            />

            <Animated.View style={[styles.micWrapper, { transform: [{ scale: pulseAnim }] }]}>
              <TouchableOpacity
                testID="mic-toggle-btn"
                activeOpacity={0.85}
                onPress={isListening ? stopListening : startListening}
                disabled={!triggerWord || isRecording}
              >
                <LinearGradient
                  colors={
                    !triggerWord || isRecording
                      ? ['#333', '#222']
                      : isListening
                      ? ['#F87171', '#EF4444']
                      : [COLORS.primary, '#9B6BFF']
                  }
                  style={styles.micBtn}
                >
                  <Ionicons
                    name={isListening ? 'stop' : 'mic'}
                    size={40}
                    color={!triggerWord || isRecording ? COLORS.textMuted : '#fff'}
                  />
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          </View>

          <Text style={styles.micLabel}>
            {!triggerWord
              ? 'Set a trigger word first'
              : isRecording
              ? 'Finish recording first'
              : isListening
              ? 'Listening... Tap to stop'
              : 'Tap to start listening'}
          </Text>
        </View>

        {/* Status */}
        <View style={styles.statusSection}>
          {isListening && (
            <View style={styles.listeningBadge}>
              <View style={styles.listeningDot} />
              <Text style={styles.listeningText}>Live Recognition Active</Text>
            </View>
          )}

          {transcript ? (
            <View style={styles.transcriptBox} testID="transcript-box">
              <Ionicons name="chatbubble-ellipses-outline" size={16} color={COLORS.textMuted} />
              <Text style={styles.transcriptText}>"{transcript}"</Text>
            </View>
          ) : null}

          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="warning-outline" size={16} color={COLORS.danger} />
              <Text style={styles.errorText} testID="voice-error">{error}</Text>
            </View>
          ) : null}
        </View>

      </View>
    </ScrollView>
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1, paddingHorizontal: 20 },

  header: { paddingTop: 20, paddingBottom: 8 },
  headerTitle: { fontSize: 28, fontWeight: '800', color: COLORS.text, letterSpacing: -0.5 },
  headerSub: { fontSize: 14, color: COLORS.textMuted, marginTop: 2 },

  displaySection: { marginTop: 16 },
  displayCard: {
    borderRadius: 24, padding: 24, alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(244,114,182,0.2)',
  },
  displayLabel: {
    fontSize: 13, color: COLORS.textMuted,
    letterSpacing: 1.5, textTransform: 'uppercase', fontWeight: '600',
  },
  countText: {
    fontSize: 88, fontWeight: '900', color: COLORS.text,
    lineHeight: 100, letterSpacing: -4,
  },
  triggerChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(244,114,182,0.1)',
    paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20,
    borderWidth: 1, borderColor: 'rgba(244,114,182,0.2)', marginTop: 8,
  },
  triggerText: { fontSize: 12, color: COLORS.accent, fontWeight: '600' },

  // Step card
  stepCard: {
    marginTop: 16, backgroundColor: COLORS.card,
    borderRadius: 20, padding: 16,
    borderWidth: 1, borderColor: COLORS.border, gap: 12,
  },
  stepHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepBadge: {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: 'rgba(124,106,246,0.15)',
    borderWidth: 1, borderColor: 'rgba(124,106,246,0.3)',
    justifyContent: 'center', alignItems: 'center',
  },
  stepBadgeText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  stepTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, flex: 1 },
  wordChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(52,211,153,0.1)',
    paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12,
    borderWidth: 1, borderColor: 'rgba(52,211,153,0.25)',
  },
  wordChipText: { fontSize: 12, color: COLORS.accentGreen, fontWeight: '600' },

  recordBtn: { borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(244,114,182,0.3)' },
  recordBtnActive: { borderColor: '#F87171' },
  recordBtnInner: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 10, paddingVertical: 14,
  },
  recordBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.accent },

  // Mic section
  micSection: {
    marginTop: 16, backgroundColor: COLORS.card,
    borderRadius: 20, padding: 16,
    borderWidth: 1, borderColor: COLORS.border, gap: 12,
  },
  micRow: { alignItems: 'center', justifyContent: 'center', height: 120 },
  ring: {
    position: 'absolute', width: 100, height: 100,
    borderRadius: 50, borderWidth: 2, borderColor: COLORS.primary,
  },
  micWrapper: {
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5, shadowRadius: 20, elevation: 12,
  },
  micBtn: {
    width: 100, height: 100, borderRadius: 50,
    justifyContent: 'center', alignItems: 'center',
  },
  micLabel: { textAlign: 'center', fontSize: 13, color: COLORS.textMuted, fontWeight: '500' },

  // Status
  statusSection: { marginTop: 12, gap: 8, marginBottom: 90 },
  listeningBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: 'rgba(52,211,153,0.1)',
    borderRadius: 12, paddingVertical: 10, paddingHorizontal: 14,
    borderWidth: 1, borderColor: 'rgba(52,211,153,0.25)',
  },
  listeningDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.accentGreen },
  listeningText: { fontSize: 13, color: COLORS.accentGreen, fontWeight: '600' },
  transcriptBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: COLORS.card, borderRadius: 12, padding: 14,
    borderWidth: 1, borderColor: COLORS.border,
  },
  transcriptText: { fontSize: 14, color: COLORS.text, fontStyle: 'italic', flex: 1 },
  errorBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: 'rgba(248,113,113,0.1)',
    borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: 'rgba(248,113,113,0.2)',
  },
  errorText: { fontSize: 13, color: COLORS.danger, flex: 1 },resetBtn: {
  flexDirection: 'row', alignItems: 'center', gap: 6,
  backgroundColor: 'rgba(248,113,113,0.1)',
  paddingHorizontal: 14, paddingVertical: 6, borderRadius: 12,
  borderWidth: 1, borderColor: 'rgba(248,113,113,0.2)',
  marginTop: 8,
},
resetText: { fontSize: 13, color: COLORS.danger, fontWeight: '600' },
})