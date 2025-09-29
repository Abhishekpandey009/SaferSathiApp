import React, { createContext, useContext, useState } from 'react';
import { Colors } from '../constants/Colors';

export type ThemeType = 'light' | 'dark';
const ThemeContext = createContext<{
  theme: ThemeType;
  setTheme: (theme: ThemeType) => void;
  themeColors: any;
}>({
  theme: 'light',
  setTheme: () => {},
  themeColors: Colors.light,
});

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [theme, setTheme] = useState<ThemeType>('light');
  const themeColors = theme === 'dark' ? Colors.dark : Colors.light;
  return (
    <ThemeContext.Provider value={{ theme, setTheme, themeColors }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useThemeContext = () => useContext(ThemeContext);
