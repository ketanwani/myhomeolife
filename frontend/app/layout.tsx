import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'HomeoCare - Homeopathic Practice Management',
  description: 'Manage patients, consultations, and invoices for your homeopathic practice',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
