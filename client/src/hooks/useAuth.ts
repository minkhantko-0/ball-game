import { useState, useEffect } from 'react';

interface User {
  username: string;
  token: string;
}

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    const username = localStorage.getItem('username');
    if (token && username) {
      setUser({ username, token });
    }
  }, []);

  const signIn = (username: string, token: string) => {
    setUser({ username, token });
  };

  const signOut = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('username');
    setUser(null);
  };

  return { user, signIn, signOut };
};
