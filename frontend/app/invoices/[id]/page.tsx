'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Layout from '@/components/Layout';
import Link from 'next/link';
import { invoicesAPI } from '@/lib/api';
import { Invoice } from '@/lib/types';

export default function InvoiceDetailPage() {
  const params = useParams();
  const id = params?.id as string;

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (id) {
      fetchInvoice();
    }
  }, [id]);

  const fetchInvoice = async () => {
    try {
      const response = await invoicesAPI.getById(parseInt(id));
      setInvoice(response.data);
    } catch (error) {
      console.error('Error fetching invoice:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    setDownloading(true);
    try {
      const response = await invoicesAPI.getPDF(parseInt(id));
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `invoice_${invoice?.invoice_id}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('Failed to download PDF');
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleUpdateStatus = async (newStatus: 'unpaid' | 'paid') => {
    try {
      await invoicesAPI.update(parseInt(id), { status: newStatus });
      fetchInvoice();
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status');
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="text-center py-12">Loading...</div>
      </Layout>
    );
  }

  if (!invoice) {
    return (
      <Layout>
        <div className="text-center py-12">Invoice not found</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Action Buttons - Hidden when printing */}
        <div className="flex justify-between items-center no-print">
          <h1 className="text-3xl font-bold text-gray-900">Invoice Details</h1>
          <div className="space-x-2">
            <button onClick={handlePrint} className="btn-secondary">
              🖨️ Print Invoice
            </button>
            <button
              onClick={handleDownloadPDF}
              disabled={downloading}
              className="btn-primary"
            >
              {downloading ? 'Downloading...' : '📄 Download PDF'}
            </button>
          </div>
        </div>

        {/* Invoice Content */}
        <div className="card max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center border-b-2 border-primary-600 pb-6 mb-6">
            <h1 className="text-4xl font-bold text-primary-800 mb-2">
              HomeoCare Clinic
            </h1>
            <p className="text-sm text-gray-600">
              Professional Homeopathic Services
            </p>
          </div>

          {/* Invoice Title */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-primary-700">INVOICE</h2>
          </div>

          {/* Invoice Info */}
          <div className="grid grid-cols-2 gap-6 mb-6">
            <div>
              <div className="text-sm text-gray-500">Invoice Number</div>
              <div className="font-mono text-sm">{invoice.invoice_id}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Date</div>
              <div>{new Date(invoice.date).toLocaleDateString()}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Status</div>
              <div>
                <span
                  className={`px-3 py-1 text-sm font-semibold rounded-full ${
                    invoice.status === 'paid'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {invoice.status.toUpperCase()}
                </span>
                <div className="mt-2 no-print">
                  {invoice.status === 'unpaid' ? (
                    <button
                      onClick={() => handleUpdateStatus('paid')}
                      className="text-sm text-green-600 hover:text-green-800"
                    >
                      Mark as Paid
                    </button>
                  ) : (
                    <button
                      onClick={() => handleUpdateStatus('unpaid')}
                      className="text-sm text-red-600 hover:text-red-800"
                    >
                      Mark as Unpaid
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Patient Details */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-bold text-lg mb-2">Patient Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-500">Name</div>
                <div className="font-medium">{invoice.patient_details?.name}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Age / Gender</div>
                <div className="font-medium">
                  {invoice.patient_details?.age} /{' '}
                  {invoice.patient_details?.gender === 'M'
                    ? 'Male'
                    : invoice.patient_details?.gender === 'F'
                    ? 'Female'
                    : 'Other'}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Phone</div>
                <div className="font-medium">{invoice.patient_details?.phone}</div>
              </div>
            </div>
          </div>

          {/* Consultation Details */}
          {invoice.consultation_details && (
            <div className="mb-6 p-4 bg-blue-50 rounded-lg">
              <h3 className="font-bold text-lg mb-2">Consultation Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-gray-500">Consultation Date</div>
                  <div className="font-medium">
                    {new Date(
                      invoice.consultation_details.consultation_date
                    ).toLocaleString()}
                  </div>
                </div>
                {invoice.consultation_details.diagnosis && (
                  <div>
                    <div className="text-sm text-gray-500">Diagnosis</div>
                    <div className="font-medium">
                      {invoice.consultation_details.diagnosis}
                    </div>
                  </div>
                )}
              </div>
              <div className="mt-2 no-print">
                <Link
                  href={`/consultations/${invoice.consultation}`}
                  className="text-sm text-primary-600 hover:text-primary-800"
                >
                  View Consultation →
                </Link>
              </div>
            </div>
          )}

          {/* Line Items */}
          <div className="mb-6">
            <h3 className="font-bold text-lg mb-3">Services</h3>
            <table className="min-w-full">
              <thead className="bg-primary-800 text-white">
                <tr>
                  <th className="px-4 py-3 text-left">Description</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {invoice.line_items.map((item, index) => (
                  <tr key={index} className="bg-white">
                    <td className="px-4 py-3">{item.name}</td>
                    <td className="px-4 py-3 text-right">
                      ${parseFloat(item.price.toString()).toFixed(2)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-gray-100 font-bold text-lg">
                  <td className="px-4 py-4">TOTAL</td>
                  <td className="px-4 py-4 text-right">
                    ${parseFloat(invoice.amount).toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Description */}
          {invoice.description && (
            <div className="mb-6">
              <h3 className="font-bold text-lg mb-2">Notes</h3>
              <div className="bg-gray-50 p-4 rounded-lg whitespace-pre-wrap">
                {invoice.description}
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-gray-200 text-center text-sm text-gray-500">
            <p className="italic">Thank you for choosing our services!</p>
            <p className="mt-1">This is a computer-generated invoice.</p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
