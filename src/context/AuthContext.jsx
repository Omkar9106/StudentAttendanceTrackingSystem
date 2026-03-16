"use client";

import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setLoading(false);
      
      // If user is logged in and on auth pages, redirect to dashboard
      if (user && typeof window !== 'undefined') {
        const currentPath = window.location.pathname;
        if (currentPath.includes('/login') || currentPath.includes('/signup')) {
          window.location.href = '/dashboard';
        }
      }
    });

    return unsubscribe;
  }, []);

  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
      // Redirect to login page after sign out
      if (typeof window !== 'undefined') {
        window.location.href = '/dashboard/login';
      }
      return true;
    } catch (error) {
      console.error("Error signing out:", error);
      return false;
    }
  };

  const value = {
    currentUser,
    loading,
    signOut,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
