import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

interface AuthContextType {
  uid: string | null;
  setUID: (uid: string | null) => void;
  user: any;
  setUser: (user: any) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [uid, setUID] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);

  // Load from localStorage on app start
  useEffect(() => {
    const storedUid = localStorage.getItem('uid');
    const storedUser = localStorage.getItem('user');

    if (storedUid) {
      setUID(storedUid);
    }
    
    if (storedUser) {
      try {
        const parsedUser = typeof storedUser === 'string' ? JSON.parse(storedUser) : storedUser;
        
        // Use the new key 'ai_credits_remaining' from API
        if (parsedUser && (parsedUser.ai_credits_remaining === undefined || parsedUser.ai_credits_remaining === null)) {
          // Fallback to 3 if not present (for new local testing)
          parsedUser.ai_credits_remaining = 3;
          localStorage.setItem('user', JSON.stringify(parsedUser));
        }

        setUser(parsedUser);
      } catch (e) {
        console.error("Error parsing user data from localStorage:", e);
        setUser(null);
      }
    }
  }, []);

  // Custom function to update user state and localStorage simultaneously
  const updateUserData = (updatedUser: any) => {
    setUser(updatedUser);
    if (updatedUser) {
      localStorage.setItem('user', JSON.stringify(updatedUser));
    } else {
      localStorage.removeItem('user');
    }
  };

  const updateUID = (id: string | null) => {
    setUID(id);
    if (id) {
      localStorage.setItem('uid', id);
    } else {
      localStorage.removeItem('uid');
    }
  };

  return (
    <AuthContext.Provider value={{ uid, setUID: updateUID, user, setUser: updateUserData }}>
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
