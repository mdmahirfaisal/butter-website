import type { Metadata, Viewport } from 'next'
import { DM_Sans, Space_Mono } from 'next/font/google'

import './globals.css'

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
})

const spaceMono = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-space-mono',
})

export const metadata: Metadata = {
  title: 'Butter – Find Your Perfect Size When Shopping Online',
  description:
    'Butter is a Chrome extension that helps you find your perfect fit when shopping online. Enter your measurements once and never guess your size again.',
  icons: {
    icon: '/images/butter-logo.png',
    apple: '/images/butter-logo.png',
  },
  openGraph: {
    title: 'Butter – Find Your Perfect Size When Shopping Online',
    description:
      'Butter is a Chrome extension that helps you find your perfect fit when shopping online. Enter your measurements once and never guess your size again.',
    images: [
      {
        url: '/images/og-butter.png',
        width: 1280,
        height: 640,
        alt: 'Butter – Find Your Perfect Size When Shopping Online',
      },
    ],
    siteName: 'Butter',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Butter – Find Your Perfect Size When Shopping Online',
    description:
      'Butter is a Chrome extension that helps you find your perfect fit when shopping online. Enter your measurements once and never guess your size again.',
    images: ['/images/og-butter.png'],
  },
}

export const viewport: Viewport = {
  themeColor: '#FFE500',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body
        className={`${dmSans.variable} ${spaceMono.variable} font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  )
}
