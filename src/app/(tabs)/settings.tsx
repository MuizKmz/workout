import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';

export default function Placeholder() {
  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.text}>Coming next.</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { color: colors.textSecondary, fontSize: 16 },
});
