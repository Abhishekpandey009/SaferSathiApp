import { useColorScheme as useSystemColorScheme } from 'react-native';
import { useThemeContext } from '../components/ThemeContext';


export function useColorScheme(): 'light' | 'dark' {
	const { theme } = useThemeContext();
	const systemScheme = useSystemColorScheme();
	return theme || systemScheme || 'light';
}
