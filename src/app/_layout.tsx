import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { migrate } from '../db/migrate';
import { colors } from '../theme/colors';

// The root layout wraps every screen. SQLiteProvider opens the database once
// and runs migrations before any screen can query it.
export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="workout.db" onInit={migrate}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      />
    </SQLiteProvider>
  );
}
