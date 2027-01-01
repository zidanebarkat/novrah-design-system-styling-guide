'use client'

import * as React from 'react'
import { ThemeProvider as NextThemesProvider } from 'next-themes'

// React 19 warns about <script> rendered on the client. The theme script only needs to run from the
// server HTML (to avoid a flash), so on the client it is marked inert.
const scriptProps =
  typeof window === 'undefined' ? undefined : ({ type: 'application/json', suppressHydrationWarning: true } as const)

export function ThemeProvider({ children, ...props }: React.ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider scriptProps={scriptProps} {...props}>
      {children}
    </NextThemesProvider>
  )
}
