import { RouterProvider } from 'react-router';
import { LocaleProvider } from './i18n/use-locale.tsx';
import { ProgressProvider } from './learning/progress-store.tsx';
import { router } from './router.tsx';

export function App() {
  return (
    <LocaleProvider>
      <ProgressProvider>
        <RouterProvider router={router} />
      </ProgressProvider>
    </LocaleProvider>
  );
}
