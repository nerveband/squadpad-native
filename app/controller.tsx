import { View, Text, StyleSheet } from 'react-native';

export default function ControllerScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Controller</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0d0b1a' },
  text: { color: '#e8e0f0', fontSize: 24 },
});
