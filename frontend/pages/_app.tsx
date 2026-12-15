import type { AppProps } from 'next/app';
import { Toaster } from 'react-hot-toast';
import { AppProvider } from '../components/AppContext';
import Layout from '../components/Layout';
import '../styles/globals.css';

export default function App({ Component, pageProps }: AppProps) {
  return (
    <AppProvider>
      <Layout>
        <Component {...pageProps} />
      </Layout>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1a1a1a',
            color: '#F0F0F0',
            border: '1px solid rgba(255,255,255,0.08)',
            fontFamily: 'var(--font-body)',
            fontSize: '0.875rem',
          },
          success: { iconTheme: { primary: '#C8F135', secondary: '#0D0D0D' } },
          error:   { iconTheme: { primary: '#FF5733', secondary: '#0D0D0D' } },
        }}
      />
    </AppProvider>
  );
}
