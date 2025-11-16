'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Layout from '@/components/Layout';
import Link from 'next/link';
import { patientsAPI, consultationsAPI } from '@/lib/api';
import { Patient, Consultation } from '@/lib/types';

export default function PatientDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [patient, setPatient] = useState<Patient | null>(null);
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: 'M',
    phone: '',
    address: '',
    notes: '',
  });

  useEffect(() => {
    if (id) {
      fetchPatientData();
    }
  }, [id]);

  const fetchPatientData = async () => {
    try {
      const [patientRes, consultationsRes] = await Promise.all([
        patientsAPI.getById(parseInt(id)),
        consultationsAPI.getAll(parseInt(id)),
      ]);

      setPatient(patientRes.data);
      setConsultations(consultationsRes.data);
      setFormData({
        name: patientRes.data.name,
        age: patientRes.data.age.toString(),
        gender: patientRes.data.gender,
        phone: patientRes.data.phone,
        address: patientRes.data.address || '',
        notes: patientRes.data.notes || '',
      });
    } catch (error) {
      console.error('Error fetching patient:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await patientsAPI.update(parseInt(id), {
        ...formData,
        age: parseInt(formData.age),
      });
      setEditing(false);
      fetchPatientData();
    } catch (error) {
      console.error('Error updating patient:', error);
    }
  };

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this patient? This action cannot be undone.')) {
      try {
        await patientsAPI.delete(parseInt(id));
        router.push('/patients');
      } catch (error) {
        console.error('Error deleting patient:', error);
        alert('Failed to delete patient');
      }
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="text-center py-12">Loading...</div>
      </Layout>
    );
  }

  if (!patient) {
    return (
      <Layout>
        <div className="text-center py-12">Patient not found</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Patient Details</h1>
          <div className="space-x-2">
            {!editing && (
              <>
                <button onClick={() => setEditing(true)} className="btn-secondary">
                  Edit
                </button>
                <button onClick={handleDelete} className="btn-danger">
                  Delete
                </button>
              </>
            )}
          </div>
        </div>

        {editing ? (
          <form onSubmit={handleUpdate} className="card space-y-4">
            <div>
              <label className="label">Full Name *</label>
              <input
                type="text"
                required
                className="input-field"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Age *</label>
                <input
                  type="number"
                  required
                  className="input-field"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Gender *</label>
                <select
                  required
                  className="input-field"
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                >
                  <option value="M">Male</option>
                  <option value="F">Female</option>
                  <option value="O">Other</option>
                </select>
              </div>
            </div>

            <div>
              <label className="label">Phone *</label>
              <input
                type="tel"
                required
                className="input-field"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>

            <div>
              <label className="label">Address</label>
              <textarea
                rows={3}
                className="input-field"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              />
            </div>

            <div>
              <label className="label">Notes</label>
              <textarea
                rows={4}
                className="input-field"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>

            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                Save Changes
              </button>
            </div>
          </form>
        ) : (
          <div className="card">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-500">Name</div>
                <div className="text-lg font-medium">{patient.name}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Age / Gender</div>
                <div className="text-lg font-medium">
                  {patient.age} / {patient.gender === 'M' ? 'Male' : patient.gender === 'F' ? 'Female' : 'Other'}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Phone</div>
                <div className="text-lg font-medium">{patient.phone}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Created</div>
                <div className="text-lg font-medium">
                  {new Date(patient.created_at).toLocaleDateString()}
                </div>
              </div>
              {patient.address && (
                <div className="col-span-2">
                  <div className="text-sm text-gray-500">Address</div>
                  <div className="text-lg font-medium">{patient.address}</div>
                </div>
              )}
              {patient.notes && (
                <div className="col-span-2">
                  <div className="text-sm text-gray-500">Notes</div>
                  <div className="text-lg font-medium">{patient.notes}</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Consultations */}
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Consultation History</h2>
            <Link
              href={`/consultations/new?patient=${id}`}
              className="btn-primary"
            >
              New Consultation
            </Link>
          </div>

          {consultations.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No consultations yet
            </div>
          ) : (
            <div className="space-y-4">
              {consultations.map((consultation) => (
                <div
                  key={consultation.id}
                  className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-medium">
                        {new Date(consultation.consultation_date).toLocaleString()}
                      </div>
                      {consultation.diagnosis && (
                        <div className="text-sm text-gray-600 mt-1">
                          {consultation.diagnosis}
                        </div>
                      )}
                    </div>
                    <Link
                      href={`/consultations/${consultation.id}`}
                      className="text-primary-600 hover:text-primary-900"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
