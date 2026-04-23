import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import { COLORS } from './(tabs)/_layout'

export default function RootLayout() {
  return (
    <SafeAreaProvider>
    <SafeAreaView style={{flex:1,backgroundColor:COLORS.bg}}  >
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
      </SafeAreaView>
    </SafeAreaProvider>
  )
}
