'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Layout from '@/components/Layout';
import Link from 'next/link';
import { consultationsAPI } from '@/lib/api';
import { Consultation } from '@/lib/types';

export default function ConsultationDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [consultation, setConsultation] = useState<Consultation | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [remedies, setRemedies] = useState<string>('');
  const [savingRemedies, setSavingRemedies] = useState(false);

  useEffect(() => {
    if (id) {
      fetchConsultation();
    }
  }, [id]);

  const fetchConsultation = async () => {
    try {
      const response = await consultationsAPI.getById(parseInt(id));
      setConsultation(response.data);
      if (response.data.final_prescribed_remedies) {
        setRemedies(response.data.final_prescribed_remedies.join(', '));
      }
    } catch (error) {
      console.error('Error fetching consultation:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async () => {
    setAnalyzing(true);
    try {
      const response = await consultationsAPI.analyze(parseInt(id));
      setConsultation(response.data);
    } catch (error) {
      console.error('Error analyzing consultation:', error);
      alert('Failed to analyze consultation');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSaveRemedies = async () => {
    setSavingRemedies(true);
    try {
      const remediesArray = remedies
        .split(',')
        .map((r) => r.trim())
        .filter((r) => r.length > 0);

      await consultationsAPI.update(parseInt(id), {
        final_prescribed_remedies: remediesArray,
      });

      alert('Remedies saved successfully!');
      fetchConsultation();
    } catch (error) {
      console.error('Error saving remedies:', error);
      alert('Failed to save remedies');
    } finally {
      setSavingRemedies(false);
    }
  };

  const handleCreateInvoice = () => {
    router.push(`/invoices/new?consultation=${id}`);
  };

  if (loading) {
    return (
      <Layout>
        <div className="text-center py-12">Loading...</div>
      </Layout>
    );
  }

  if (!consultation) {
    return (
      <Layout>
        <div className="text-center py-12">Consultation not found</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Consultation Details</h1>
          <div className="space-x-2">
            {consultation.patient_details && (
              <Link
                href={`/patients/${consultation.patient}`}
                className="btn-secondary"
              >
                View Patient
              </Link>
            )}
          </div>
        </div>

        {/* Patient & Date Info */}
        <div className="card">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-sm text-gray-500">Patient</div>
              <div className="text-lg font-medium">
                {consultation.patient_details?.name || `Patient #${consultation.patient}`}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Consultation Date</div>
              <div className="text-lg font-medium">
                {new Date(consultation.consultation_date).toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        {/* Consultation Notes */}
        <div className="card">
          <h2 className="text-xl font-bold mb-4">Consultation Notes</h2>
          <div className="whitespace-pre-wrap bg-gray-50 p-4 rounded-lg">
            {consultation.notes}
          </div>
        </div>

        {consultation.diagnosis && (
          <div className="card">
            <h2 className="text-xl font-bold mb-4">Diagnosis</h2>
            <div className="whitespace-pre-wrap bg-gray-50 p-4 rounded-lg">
              {consultation.diagnosis}
            </div>
          </div>
        )}

        {/* AI Analysis Section */}
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">AI Analysis</h2>
            <button
              onClick={handleAnalyze}
              disabled={analyzing}
              className="btn-primary"
            >
              {analyzing ? 'Analyzing...' : consultation.ai_summary ? 'Re-analyze' : 'Run AI Analysis'}
            </button>
          </div>

          {consultation.ai_summary ? (
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-gray-700 mb-2">Summary</h3>
                <div className="bg-blue-50 p-4 rounded-lg">
                  {consultation.ai_summary}
                </div>
              </div>

              {consultation.ai_key_symptoms && consultation.ai_key_symptoms.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-700 mb-2">Key Symptoms</h3>
                  <div className="flex flex-wrap gap-2">
                    {consultation.ai_key_symptoms.map((symptom, index) => (
                      <span
                        key={index}
                        className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm"
                      >
                        {symptom}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {consultation.ai_suggested_rubrics && consultation.ai_suggested_rubrics.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-700 mb-2">Suggested Rubrics</h3>
                  <ul className="list-disc list-inside bg-gray-50 p-4 rounded-lg space-y-1">
                    {consultation.ai_suggested_rubrics.map((rubric, index) => (
                      <li key={index} className="text-sm">{rubric}</li>
                    ))}
                  </ul>
                </div>
              )}

              {consultation.ai_suggested_remedies && consultation.ai_suggested_remedies.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-700 mb-2">AI Suggested Remedies</h3>
                  <div className="flex flex-wrap gap-2">
                    {consultation.ai_suggested_remedies.map((remedy, index) => (
                      <span
                        key={index}
                        className="bg-purple-100 text-purple-800 px-3 py-2 rounded-lg font-medium"
                      >
                        {remedy}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              Click "Run AI Analysis" to get AI-powered insights
            </div>
          )}
        </div>

        {/* Final Prescribed Remedies */}
        <div className="card">
          <h2 className="text-xl font-bold mb-4">Final Prescribed Remedies</h2>
          <div className="space-y-4">
            <div>
              <label className="label">
                Enter remedies (comma-separated)
              </label>
              <textarea
                rows={3}
                className="input-field"
                placeholder="e.g., Belladonna 30C, Bryonia 200C, Nux Vomica 1M"
                value={remedies}
                onChange={(e) => setRemedies(e.target.value)}
              />
            </div>
            <button
              onClick={handleSaveRemedies}
              disabled={savingRemedies}
              className="btn-primary"
            >
              {savingRemedies ? 'Saving...' : 'Save Remedies'}
            </button>

            {consultation.final_prescribed_remedies &&
              consultation.final_prescribed_remedies.length > 0 && (
                <div className="mt-4">
                  <div className="text-sm text-gray-500 mb-2">Saved Remedies:</div>
                  <div className="flex flex-wrap gap-2">
                    {consultation.final_prescribed_remedies.map((remedy, index) => (
                      <span
                        key={index}
                        className="bg-primary-100 text-primary-800 px-3 py-2 rounded-lg font-medium"
                      >
                        {remedy}
                      </span>
                    ))}
                  </div>
                </div>
              )}
          </div>
        </div>

        {/* Create Invoice */}
        {consultation.final_prescribed_remedies &&
          consultation.final_prescribed_remedies.length > 0 && (
            <div className="card bg-primary-50 border border-primary-200">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-lg">Ready to bill?</h3>
                  <p className="text-sm text-gray-600">
                    Create an invoice for this consultation
                  </p>
                </div>
                <button onClick={handleCreateInvoice} className="btn-primary">
                  Create Invoice
                </button>
              </div>
            </div>
          )}
      </div>
    </Layout>
  );
}
