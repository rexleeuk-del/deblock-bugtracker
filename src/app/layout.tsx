import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Deblock Bug Detection — German Onboarding',
  description: 'Automated bug detection, triage, and resolution system for the German onboarding flow',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body className="bg-slate-100 antialiased">{children}</body>
    </html>
  )
}
