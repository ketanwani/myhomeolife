'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Layout from '@/components/Layout';
import { consultationsAPI, invoicesAPI } from '@/lib/api';
import { Consultation } from '@/lib/types';

export default function NewInvoicePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedConsultationId = searchParams?.get('consultation');

  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [selectedConsultation, setSelectedConsultation] = useState<Consultation | null>(null);
  const [formData, setFormData] = useState({
    consultation_id: preselectedConsultationId || '',
    description: '',
    status: 'unpaid',
  });
  const [lineItems, setLineItems] = useState([
    { name: 'Consultation Fee', price: '100.00' },
  ]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchConsultations();
  }, []);

  useEffect(() => {
    if (formData.consultation_id) {
      const consultation = consultations.find(
        (c) => c.id === parseInt(formData.consultation_id)
      );
      setSelectedConsultation(consultation || null);
    }
  }, [formData.consultation_id, consultations]);

  const fetchConsultations = async () => {
    try {
      const response = await consultationsAPI.getAll();
      setConsultations(response.data);
    } catch (error) {
      console.error('Error fetching consultations:', error);
    }
  };

  const addLineItem = () => {
    setLineItems([...lineItems, { name: '', price: '0.00' }]);
  };

  const removeLineItem = (index: number) => {
    setLineItems(lineItems.filter((_, i) => i !== index));
  };

  const updateLineItem = (index: number, field: 'name' | 'price', value: string) => {
    const updated = [...lineItems];
    updated[index][field] = value;
    setLineItems(updated);
  };

  const calculateTotal = () => {
    return lineItems.reduce((sum, item) => sum + parseFloat(item.price || '0'), 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await invoicesAPI.create({
        consultation_id: parseInt(formData.consultation_id),
        line_items: lineItems.map((item) => ({
          name: item.name,
          price: parseFloat(item.price),
        })),
        description: formData.description,
        status: formData.status as 'unpaid' | 'paid',
      });
      router.push(`/invoices/${response.data.id}`);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create invoice');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Create Invoice</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-400 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div className="card">
            <h2 className="text-xl font-bold mb-4">Consultation</h2>
            <div>
              <label htmlFor="consultation_id" className="label">
                Select Consultation *
              </label>
              <select
                id="consultation_id"
                required
                className="input-field"
                value={formData.consultation_id}
                onChange={(e) =>
                  setFormData({ ...formData, consultation_id: e.target.value })
                }
              >
                <option value="">Select a consultation</option>
                {consultations.map((consultation) => (
                  <option key={consultation.id} value={consultation.id}>
                    {consultation.patient_details?.name} -{' '}
                    {new Date(consultation.consultation_date).toLocaleDateString()} -{' '}
                    {consultation.diagnosis || 'No diagnosis'}
                  </option>
                ))}
              </select>
            </div>

            {selectedConsultation && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <div className="text-sm space-y-1">
                  <div>
                    <span className="font-medium">Patient:</span>{' '}
                    {selectedConsultation.patient_details?.name}
                  </div>
                  <div>
                    <span className="font-medium">Date:</span>{' '}
                    {new Date(selectedConsultation.consultation_date).toLocaleString()}
                  </div>
                  {selectedConsultation.final_prescribed_remedies &&
                    selectedConsultation.final_prescribed_remedies.length > 0 && (
                      <div>
                        <span className="font-medium">Remedies:</span>{' '}
                        {selectedConsultation.final_prescribed_remedies.join(', ')}
                      </div>
                    )}
                </div>
              </div>
            )}
          </div>

          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Line Items</h2>
              <button
                type="button"
                onClick={addLineItem}
                className="btn-secondary text-sm"
              >
                + Add Item
              </button>
            </div>

            <div className="space-y-3">
              {lineItems.map((item, index) => (
                <div key={index} className="flex gap-3">
                  <div className="flex-1">
                    <input
                      type="text"
                      placeholder="Item description"
                      className="input-field"
                      value={item.name}
                      onChange={(e) => updateLineItem(index, 'name', e.target.value)}
                      required
                    />
                  </div>
                  <div className="w-32">
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      className="input-field"
                      value={item.price}
                      onChange={(e) => updateLineItem(index, 'price', e.target.value)}
                      required
                    />
                  </div>
                  {lineItems.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeLineItem(index)}
                      className="text-red-600 hover:text-red-800"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex justify-between items-center text-lg font-bold">
                <span>Total:</span>
                <span>${calculateTotal().toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="text-xl font-bold mb-4">Additional Details</h2>

            <div className="space-y-4">
              <div>
                <label htmlFor="description" className="label">
                  Description / Notes
                </label>
                <textarea
                  id="description"
                  rows={3}
                  className="input-field"
                  placeholder="Optional notes..."
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                />
              </div>

              <div>
                <label htmlFor="status" className="label">
                  Payment Status
                </label>
                <select
                  id="status"
                  className="input-field"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="unpaid">Unpaid</option>
                  <option value="paid">Paid</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => router.back()}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Creating...' : 'Create Invoice'}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
