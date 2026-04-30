import { registerWidgetTaskHandler } from 'react-native-android-widget';
import { widgetTaskHandler } from './widgets/widget-task';
import { registerRootComponent } from 'expo';
import { ExpoRoot } from 'expo-router';

// Register Widget Task
registerWidgetTaskHandler(widgetTaskHandler);

// Expo Router entry
export function App() {
  const ctx = require.context('./app');
  return <ExpoRoot context={ctx} />;
}

registerRootComponent(App);
