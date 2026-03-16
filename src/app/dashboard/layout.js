"use client";

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { auth } from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { useAuth } from "@/context/AuthContext";

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const { currentUser, loading } = useAuth();

  useEffect(() => {
    if (loading) return; // Still loading auth state
    
    const currentPath = window.location.pathname;
    const isAuthPage = currentPath.includes('/login') || currentPath.includes('/signup');
    
    if (!currentUser && !isAuthPage) {
      // Redirect to login if not authenticated and not on auth pages
      router.push('/dashboard/login');
    } else if (currentUser && isAuthPage) {
      // Redirect to dashboard if already authenticated and on auth pages
      router.push('/dashboard');
    } else {
      setIsLoading(false);
    }
  }, [currentUser, loading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {children}
    </div>
  );
}
