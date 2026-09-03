if (typeof window !== 'undefined') {
  (window as any).process = (window as any).process || {
    env: {
      NODE_ENV: 'development',
      PUBLIC_URL: '',
      REACT_APP_API_URL: 'http://localhost:4000/api',
      REACT_APP_API_BASE_URL: 'http://localhost:4000',
    },
  };
}
import('./bootstrap');
export {};
