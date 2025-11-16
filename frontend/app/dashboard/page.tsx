'use client';

import { useEffect, useState } from 'react';
import Layout from '@/components/Layout';
import Link from 'next/link';
import { patientsAPI, consultationsAPI, invoicesAPI } from '@/lib/api';

export default function DashboardPage() {
  const [stats, setStats] = useState({
    patients: 0,
    consultations: 0,
    invoices: 0,
    unpaidInvoices: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [patientsRes, consultationsRes, invoicesRes] = await Promise.all([
          patientsAPI.getAll(),
          consultationsAPI.getAll(),
          invoicesAPI.getAll(),
        ]);

        const unpaidCount = invoicesRes.data.filter(
          (inv: any) => inv.status === 'unpaid'
        ).length;

        setStats({
          patients: patientsRes.data.length,
          consultations: consultationsRes.data.length,
          invoices: invoicesRes.data.length,
          unpaidInvoices: unpaidCount,
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>

        {loading ? (
          <div className="text-center py-12">Loading...</div>
        ) : (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                <div className="text-sm font-medium opacity-90">Total Patients</div>
                <div className="text-4xl font-bold mt-2">{stats.patients}</div>
                <Link href="/patients" className="text-sm mt-4 inline-block hover:underline">
                  View all →
                </Link>
              </div>

              <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
                <div className="text-sm font-medium opacity-90">Consultations</div>
                <div className="text-4xl font-bold mt-2">{stats.consultations}</div>
                <Link href="/consultations" className="text-sm mt-4 inline-block hover:underline">
                  View all →
                </Link>
              </div>

              <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                <div className="text-sm font-medium opacity-90">Invoices</div>
                <div className="text-4xl font-bold mt-2">{stats.invoices}</div>
                <Link href="/invoices" className="text-sm mt-4 inline-block hover:underline">
                  View all →
                </Link>
              </div>

              <div className="card bg-gradient-to-br from-red-500 to-red-600 text-white">
                <div className="text-sm font-medium opacity-90">Unpaid Invoices</div>
                <div className="text-4xl font-bold mt-2">{stats.unpaidInvoices}</div>
                <Link href="/invoices" className="text-sm mt-4 inline-block hover:underline">
                  View all →
                </Link>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="card">
              <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Link
                  href="/patients/new"
                  className="p-4 border-2 border-primary-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all text-center"
                >
                  <div className="text-3xl mb-2">👤</div>
                  <div className="font-medium">Add New Patient</div>
                </Link>

                <Link
                  href="/consultations/new"
                  className="p-4 border-2 border-primary-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all text-center"
                >
                  <div className="text-3xl mb-2">📋</div>
                  <div className="font-medium">New Consultation</div>
                </Link>

                <Link
                  href="/patients"
                  className="p-4 border-2 border-primary-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all text-center"
                >
                  <div className="text-3xl mb-2">🔍</div>
                  <div className="font-medium">Search Patients</div>
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
