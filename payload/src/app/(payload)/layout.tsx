import '@payloadcms/next/css'
import { RootLayout, handleServerFunctions } from '@payloadcms/next/layouts'
import { importMap } from './importMap'
import configPromise from '@payload-config'
import type { ServerFunctionClient } from 'payload'

export default async function Layout({ children }: { children: React.ReactNode }) {
  const serverFn: ServerFunctionClient = async (args) => {
    'use server'
    return handleServerFunctions({
      ...args,
      config: configPromise,
      importMap,
      serverFunctions: {},
    })
  }

  return (
    <RootLayout config={configPromise} importMap={importMap} serverFunction={serverFn}>
      {children}
    </RootLayout>
  )
}
