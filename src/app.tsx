import { RouterProvider } from 'react-router';
import { LocaleProvider } from './i18n/use-locale.tsx';
import { ProgressProvider } from './learning/progress-store.tsx';
import { router } from './router.tsx';
import { ThemeProvider } from './ui/theme.tsx';

export function App() {
  return (
    <ThemeProvider>
      <LocaleProvider>
        <ProgressProvider>
          <RouterProvider router={router} />
        </ProgressProvider>
      </LocaleProvider>
    </ThemeProvider>
  );
}
