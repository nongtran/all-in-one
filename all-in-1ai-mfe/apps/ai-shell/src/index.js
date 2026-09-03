if (typeof window !== 'undefined') {
    window.process = window.process || {
        env: { NODE_ENV: 'development', PUBLIC_URL: '', REACT_APP_API_URL: 'http://localhost:4000/api' },
    };
}
import('./bootstrap');
export {};
//# sourceMappingURL=index.js.map