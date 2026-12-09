import { registerRootComponent } from 'expo';
import { ExpoRoot } from 'expo-router';

// Expo Router entry
export function App() {
  const ctx = require.context('./app');
  return <ExpoRoot context={ctx} />;
}

registerRootComponent(App);
