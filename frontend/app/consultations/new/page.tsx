'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Layout from '@/components/Layout';
import { patientsAPI, consultationsAPI } from '@/lib/api';
import { Patient } from '@/lib/types';

export default function NewConsultationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedPatientId = searchParams?.get('patient');

  const [patients, setPatients] = useState<Patient[]>([]);
  const [formData, setFormData] = useState({
    patient: preselectedPatientId || '',
    consultation_date: new Date().toISOString().slice(0, 16),
    notes: '',
    diagnosis: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const response = await patientsAPI.getAll();
      setPatients(response.data);
    } catch (error) {
      console.error('Error fetching patients:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await consultationsAPI.create({
        ...formData,
        patient: parseInt(formData.patient),
      });
      router.push(`/consultations/${response.data.id}`);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to create consultation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">New Consultation</h1>

        <form onSubmit={handleSubmit} className="card space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-400 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="patient" className="label">
              Patient *
            </label>
            <select
              id="patient"
              required
              className="input-field"
              value={formData.patient}
              onChange={(e) => setFormData({ ...formData, patient: e.target.value })}
            >
              <option value="">Select a patient</option>
              {patients.map((patient) => (
                <option key={patient.id} value={patient.id}>
                  {patient.name} - {patient.age}/{patient.gender} - {patient.phone}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="consultation_date" className="label">
              Consultation Date & Time *
            </label>
            <input
              id="consultation_date"
              type="datetime-local"
              required
              className="input-field"
              value={formData.consultation_date}
              onChange={(e) =>
                setFormData({ ...formData, consultation_date: e.target.value })
              }
            />
          </div>

          <div>
            <label htmlFor="notes" className="label">
              Consultation Notes *
            </label>
            <textarea
              id="notes"
              required
              rows={8}
              className="input-field"
              placeholder="Enter detailed consultation notes, symptoms, observations..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>

          <div>
            <label htmlFor="diagnosis" className="label">
              Diagnosis
            </label>
            <textarea
              id="diagnosis"
              rows={3}
              className="input-field"
              placeholder="Enter diagnosis..."
              value={formData.diagnosis}
              onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
            />
          </div>

          <div className="flex justify-end space-x-4 pt-4">
            <button
              type="button"
              onClick={() => router.back()}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Creating...' : 'Create Consultation'}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
