import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

interface AuthContextType {
  uid: string | null;
  setUID: (uid: string | null) => void;
  user: any;
  setUser: (user: any) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [uid, setUidState] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);

  // Load from localStorage on app start using updateUID for consistency
  useEffect(() => {
    const storedUid = localStorage.getItem('uid');
    if (storedUid) {
      updateUID(storedUid);
    }
  }, []);

  
  useEffect(() => {
    if (uid) {
      import('../services/HomeService').then(({ default: HomeService }) => {
        HomeService.getUser({ uid })
          .then((freshUser) => {
            if (freshUser) {
              setUser(freshUser);
            }
          })
          .catch((err) => console.error("Failed to sync fresh user data:", err));
      });
    } else {
      setUser(null);
    }
  }, [uid]);

  // Update UID and sync with localStorage
  const updateUID = (id: string | null) => {
    setUidState(id);
    if (id) {
      localStorage.setItem('uid', id);
    } else {
      localStorage.removeItem('uid');
      localStorage.removeItem('user'); // Clear user data as well
    }
  };

  const logout = () => {
    updateUID(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ uid, setUID: updateUID, user, setUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
