import './globals.css';
import { ReactNode } from 'react';

export const metadata = {
  title: 'Sweden Flyer Index',
  description: 'Weekly flyer index for major Swedish supermarkets',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
