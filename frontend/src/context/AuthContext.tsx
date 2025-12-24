import { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';
import Keycloak from 'keycloak-js';

// Initialize Keycloak instance
const keycloakConfig = {
  url: import.meta.env.VITE_KEYCLOAK_URL || 'http://localhost:8080',
  realm: import.meta.env.VITE_KEYCLOAK_REALM || 'todo-realm',
  clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID || 'todo-frontend',
};

const keycloak = new Keycloak(keycloakConfig);

interface User {
  id: string;
  email: string;
  name: string;
  roles: string[];
}

interface AuthContextType {
  authenticated: boolean;
  loading: boolean;
  user: User | null;
  logout: () => void;
  hasRole: (role: string) => boolean;
  keycloak: typeof keycloak;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const isInitialized = useRef(false);

  useEffect(() => {
    // Prevent double initialization in React StrictMode
    if (isInitialized.current) {
      return;
    }
    
    isInitialized.current = true;

    keycloak
      .init({
        onLoad: 'login-required',
        checkLoginIframe: false,
      })
      .then((auth) => {
        setAuthenticated(auth);
        if (auth && keycloak.tokenParsed) {
          setUser({
            id: keycloak.tokenParsed.sub || '',
            email: keycloak.tokenParsed.email || '',
            name: keycloak.tokenParsed.name || '',
            roles: keycloak.tokenParsed.realm_access?.roles || [],
          });
        }
        setLoading(false);
      })
      .catch((error) => {
        console.error('Keycloak initialization failed:', error);
        setLoading(false);
      });

    // Auto-refresh token
    const interval = setInterval(() => {
      keycloak.updateToken(70).catch(() => {
        console.error('Token refresh failed, redirecting to login...');
        keycloak.login();
      });
    }, 60000);

    return () => {
      clearInterval(interval);
    };
  }, []);

  const logout = () => {
    keycloak.logout({ redirectUri: window.location.origin });
  };

  const hasRole = (role: string) => {
    return user?.roles?.includes(role) || false;
  };

  return (
    <AuthContext.Provider
      value={{ authenticated, loading, user, logout, hasRole, keycloak }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default keycloak;