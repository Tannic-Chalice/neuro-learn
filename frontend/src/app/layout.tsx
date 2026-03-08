import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'OS Concepts Playground',
  description: 'Interactive learning environment for Operating Systems concepts',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
