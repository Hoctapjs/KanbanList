import type { ReactNode } from 'react';

import './globals.css';

export const metadata = {
  title: 'Kanban Dashboard',
  description: 'Kanban dashboard scaffold with JSON-backed data storage.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
