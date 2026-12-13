import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { AntdRegistry } from '@ant-design/nextjs-registry'
import { GenreProvider } from '@/context/GenreContext'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

export const metadata: Metadata = {
  title: 'Habsida Movie Search',
  description: 'Search and discover movies',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AntdRegistry>
          <GenreProvider>{children}</GenreProvider>
        </AntdRegistry>
      </body>
    </html>
  )
}