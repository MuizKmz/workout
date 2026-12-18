import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { migrate } from '../db/migrate';
import { SettingsProvider } from '../state/settings';
import { colors } from '../theme/colors';

// Root: open the database (running migrations), load settings, then show screens.
// The four tabs live in the (tabs) group; player, summary and exercise cards open on top.
export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="workout.db" onInit={migrate}>
      <SettingsProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
            animation: 'fade',
          }}
        >
          <Stack.Screen name="player" options={{ gestureEnabled: false }} />
        </Stack>
      </SettingsProvider>
    </SQLiteProvider>
  );
}
