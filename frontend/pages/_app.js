import '../styles/globals.css';
import { AuthProvider } from '../utils/auth';
import { ToastProvider } from '../context/ToastContext';
import Head from 'next/head';

export default function App({ Component, pageProps }) {
  return (
    <AuthProvider>
      <ToastProvider>
        <Head>
          <title>AgriPulse — Smart Agriculture Dashboard</title>
          <meta name="viewport" content="width=device-width, initial-scale=1" />
        </Head>
        <Component {...pageProps} />
      </ToastProvider>
    </AuthProvider>
  );
}
