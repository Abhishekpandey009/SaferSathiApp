import { Slot } from 'expo-router';
import { ThemeProvider } from '../components/ThemeContext';

export default function Layout() {
  return (
    <ThemeProvider>
      <Slot />
    </ThemeProvider>
  );
}