import { RouterProvider } from 'react-router';
import { router } from './routes';
import { ThemeProvider } from './context/ThemeContext';
import { LiveViewersProvider } from './context/LiveViewersContext';
import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <ThemeProvider>
      <LiveViewersProvider>
        <Toaster
          position="top-right"
          reverseOrder={false}
          toastOptions={{
            duration: 3000,
            style: {
              borderRadius: '12px',
              background: '#0f172a',
              color: '#f8fafc',
              border: '1px solid rgba(59, 130, 246, 0.35)',
            },
          }}
        />

        <RouterProvider router={router} />
      </LiveViewersProvider>
    </ThemeProvider>
  );
}

export default App;
