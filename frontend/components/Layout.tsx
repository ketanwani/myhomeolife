'use client';

import { ReactNode, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { clearTokens, isAuthenticated } from '@/lib/auth';
import { authAPI } from '@/lib/api';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      if (!isAuthenticated()) {
        router.push('/login');
        return;
      }

      try {
        const response = await authAPI.getCurrentUser();
        setUser(response.data);
      } catch (error) {
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  const handleLogout = () => {
    clearTokens();
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-primary-800 text-white shadow-lg no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center space-x-8">
              <Link href="/dashboard" className="text-2xl font-bold">
                HomeoCare
              </Link>
              <div className="hidden md:flex space-x-4">
                <Link
                  href="/dashboard"
                  className={`px-3 py-2 rounded-md text-sm font-medium ${
                    pathname === '/dashboard'
                      ? 'bg-primary-900'
                      : 'hover:bg-primary-700'
                  }`}
                >
                  Dashboard
                </Link>
                <Link
                  href="/patients"
                  className={`px-3 py-2 rounded-md text-sm font-medium ${
                    pathname?.startsWith('/patients')
                      ? 'bg-primary-900'
                      : 'hover:bg-primary-700'
                  }`}
                >
                  Patients
                </Link>
                <Link
                  href="/consultations"
                  className={`px-3 py-2 rounded-md text-sm font-medium ${
                    pathname?.startsWith('/consultations')
                      ? 'bg-primary-900'
                      : 'hover:bg-primary-700'
                  }`}
                >
                  Consultations
                </Link>
                <Link
                  href="/invoices"
                  className={`px-3 py-2 rounded-md text-sm font-medium ${
                    pathname?.startsWith('/invoices')
                      ? 'bg-primary-900'
                      : 'hover:bg-primary-700'
                  }`}
                >
                  Invoices
                </Link>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm">
                Welcome, {user?.first_name || user?.username}
              </span>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-primary-600 hover:bg-primary-700 rounded-md text-sm font-medium transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
