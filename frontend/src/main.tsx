import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import App from './App.tsx';
import { store } from './store/store.ts';
import AppProvider from './providers/AppProvider.tsx';
import { Toaster } from 'react-hot-toast';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools/production';
import queryClient from './lib/queryClient.ts';

ReactDOM.createRoot(document.getElementById('vm-app')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <Provider store={store}>
          <Toaster
            position="top-right"
            containerStyle={{
              marginTop: '48px',
            }}
          />
          <App />
        </Provider>
      </AppProvider>
      {import.meta.env.VITE_APP_MODE !== 'production' && (
        <ReactQueryDevtools initialIsOpen={false} />
      )}
    </QueryClientProvider>
  </React.StrictMode>
);
