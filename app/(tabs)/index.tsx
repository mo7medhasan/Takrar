import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  
  Animated,
  Alert,
  ScrollView,
} from 'react-native'
import { useEffect, useRef } from 'react'
import { useCounterStore } from '../../store/counterStore'
import { Ionicons } from '@expo/vector-icons'
import { COLORS } from './_layout'
import { LinearGradient } from 'expo-linear-gradient'
// import { SafeAreaView } from 'react-native-safe-area-context'

export default function ManualCounter() {
  const {
    count,
    savedValues,
    increment,
    decrement,
    reset,
    saveToStorage,
    clearHistory,
  } = useCounterStore()

  // Bounce animation on count change
  const scaleAnim = useRef(new Animated.Value(1)).current



  const handleIncrement = () => {
    increment()
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.15,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }),
    ]).start()
  }

  const handleReset = () => {
    Alert.alert('Reset Counter', 'Set counter back to 0?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: reset },
    ])
  }

  const handleClearHistory = () => {
    Alert.alert('Clear History', 'Delete all saved values?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: clearHistory },
    ])
  }

  return (
    <LinearGradient
      colors={[COLORS.bg, '#0D0D18', '#0A0A14']}
      style={styles.root}
    >
      <ScrollView style={{ flex: 1 }}>
      <View style={styles.safe}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Manual Counter</Text>
          <Text style={styles.headerSub}>Track anything, anytime</Text>
        </View>

        {/* Count Display */}
        <View style={styles.displayWrap}>
          <LinearGradient
            colors={['rgba(124,106,246,0.15)', 'rgba(244,114,182,0.08)']}
            style={styles.displayCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.displayGlow} />
            <Text style={styles.label}>Current Count</Text>
            <Animated.Text
              style={[styles.countText, { transform: [{ scale: scaleAnim }] }]}
              testID="counter-value"
            >
              {count}
            </Animated.Text>
            <View style={styles.pillRow}>
              <View style={styles.pill}>
                <Ionicons name="save-outline" size={12} color={COLORS.primary} />
                <Text style={styles.pillText}>
                  {savedValues.length} saved
                </Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* Counter Controls */}
        <View style={styles.controls}>
          <TouchableOpacity
            testID="decrement-btn"
            style={[styles.ctrlBtn, styles.ctrlBtnSecondary]}
            onPress={decrement}
            activeOpacity={0.75}
          >
            <Ionicons name="remove" size={28} color={COLORS.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            testID="increment-btn"
            style={[styles.ctrlBtn, styles.ctrlBtnPrimary]}
            onPress={handleIncrement}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={[COLORS.primary, '#9B6BFF']}
              style={styles.ctrlBtnGradient}
            >
              <Ionicons name="add" size={36} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            testID="reset-btn"
            style={[styles.ctrlBtn, styles.ctrlBtnSecondary]}
            onPress={handleReset}
            activeOpacity={0.75}
          >
            <Ionicons name="refresh" size={24} color={COLORS.danger} />
          </TouchableOpacity>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          testID="save-btn"
          style={styles.saveBtn}
          onPress={saveToStorage}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={['rgba(52,211,153,0.2)', 'rgba(52,211,153,0.08)']}
            style={styles.saveBtnInner}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Ionicons name="save" size={18} color={COLORS.accentGreen} />
            <Text style={styles.saveBtnText}>Save Value to History</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* History */}
        <View style={styles.historySection}>
          <View style={styles.historyHeader}>
            <Text style={styles.historyTitle}>Saved History</Text>
            {savedValues.length > 0 && (
              <TouchableOpacity
                testID="clear-history-btn"
                onPress={handleClearHistory}
              >
                <Text style={styles.clearText}>Clear All</Text>
              </TouchableOpacity>
            )}
          </View>

          {savedValues.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons
                name="archive-outline"
                size={40}
                color={COLORS.border}
              />
              <Text style={styles.emptyText}>No saved values yet</Text>
            </View>
          ) : (
            <FlatList
              data={[...savedValues].reverse()}
              keyExtractor={(_, i) => i.toString()}
              contentContainerStyle={{ paddingBottom: 100 }}
              showsVerticalScrollIndicator={false}
              renderItem={({ item, index }) => (
                <View
                  testID={`history-item-${index}`}
                  style={styles.historyItem}
                >
                  <View style={styles.historyBadge}>
                    <Text style={styles.historyBadgeText}>
                      #{savedValues.length - index}
                    </Text>
                  </View>
                  <Text style={styles.historyValue}>{item}</Text>
                  <Ionicons
                    name="checkmark-circle"
                    size={16}
                    color={COLORS.accentGreen}
                  />
                </View>
              )}
            />
          )}
        </View>
      </View>
      </ScrollView>
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  safe: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    paddingTop: 20,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  headerSub: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  // Display
  displayWrap: {
    marginTop: 20,
  },
  displayCard: {
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(124,106,246,0.25)',
    overflow: 'hidden',
  },
  displayGlow: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(124,106,246,0.12)',
    top: -40,
    alignSelf: 'center',
  },
  label: {
    fontSize: 13,
    color: COLORS.textMuted,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  countText: {
    fontSize: 96,
    fontWeight: '900',
    color: COLORS.text,
    lineHeight: 110,
    letterSpacing: -4,
  },
  pillRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(124,106,246,0.12)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(124,106,246,0.2)',
  },
  pillText: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
  },
  // Controls
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    marginTop: 28,
  },
  ctrlBtn: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
  },
  ctrlBtnPrimary: {
    width: 80,
    height: 80,
    borderRadius: 40,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 16,
    elevation: 10,
  },
  ctrlBtnGradient: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ctrlBtnSecondary: {
    width: 60,
    height: 60,
    backgroundColor: COLORS.card,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  // Save button
  saveBtn: {
    marginTop: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(52,211,153,0.3)',
    overflow: 'hidden',
  },
  saveBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.accentGreen,
    letterSpacing: 0.2,
  },
  // History
  historySection: {
    flex: 1,
    marginTop: 24,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    letterSpacing: 0.2,
  },
  clearText: {
    fontSize: 13,
    color: COLORS.danger,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 40,
    gap: 8,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textMuted,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  historyBadge: {
    backgroundColor: 'rgba(124,106,246,0.15)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: 'rgba(124,106,246,0.2)',
  },
  historyBadgeText: {
    fontSize: 11,
    color: COLORS.primary,
    fontWeight: '700',
  },
  historyValue: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
})
