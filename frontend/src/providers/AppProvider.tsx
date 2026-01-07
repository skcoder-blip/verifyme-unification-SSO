import { Button, Container, CssBaseline, ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { lazy, Suspense, useMemo, useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { HelmetProvider } from 'react-helmet-async';
import { BrowserRouter as Router } from 'react-router-dom';

import { ThemeModeContext } from '../contexts';
import { getAppTheme, themeConfig } from '../theme';

const ReactQueryDevtoolsProduction = lazy(() =>
  import('@tanstack/react-query-devtools/build/modern/production.js').then(
    (d) => ({
      default: d.ReactQueryDevtools,
    })
  )
);

const ErrorFallback = () => {
  return (
    <Container fixed role="alert">
      <h2 className="text-lg font-semibold">Ooops, something went wrong :( </h2>
      <Button
        className="mt-4"
        onClick={() => window.location.assign(window.location.origin)}
      >
        Refresh
      </Button>
    </Container>
  );
};

type AppProviderProps = {
  children: React.ReactNode;
};

const queryClient = new QueryClient();

function AppProvider({ children }: AppProviderProps) {
  const [mode, setMode] = useState<
    typeof themeConfig.LIGHT_MODE_THEME | typeof themeConfig.DARK_MODE_THEME
  >(themeConfig.LIGHT_MODE_THEME);

  const themeMode = useMemo(
    () => ({
      toggleThemeMode: () => {
        setMode((prevMode) =>
          prevMode === themeConfig.LIGHT_MODE_THEME
            ? themeConfig.DARK_MODE_THEME
            : themeConfig.LIGHT_MODE_THEME
        );
      },
    }),
    []
  );

  const theme = useMemo(() => getAppTheme(mode), [mode]);
  return (
    <>
      <Suspense fallback={<></>}>
        <ErrorBoundary FallbackComponent={ErrorFallback}>
          <HelmetProvider>
            <QueryClientProvider client={queryClient}>
              {import.meta.env.DEV && (
                <Suspense fallback={null}>
                  <ReactQueryDevtoolsProduction />
                </Suspense>
              )}
              <ThemeModeContext.Provider value={themeMode}>
                <ThemeProvider theme={theme}>
                  <CssBaseline />
                  <Router>{children}</Router>
                </ThemeProvider>
              </ThemeModeContext.Provider>
            </QueryClientProvider>
          </HelmetProvider>
        </ErrorBoundary>
      </Suspense>
    </>
  );
}

export default AppProvider;
