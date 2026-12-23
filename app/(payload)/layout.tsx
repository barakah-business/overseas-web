import type { Metadata } from 'next';
import config from '@payload-config';
import { handleServerFunctions, RootLayout } from '@payloadcms/next/layouts';
import React from 'react';
import { importMap } from './admin/importMap.js';
import '@payloadcms/next/css';
import '@/styles/admin-theme.css';

/* Payload admin root layout (route group — see AGENTS.md "Repo map"). */
async function serverFunction(args: import('payload').ServerFunctionClientArgs) {
  'use server';
  return handleServerFunctions({ ...args, config, importMap });
}

export const metadata: Metadata = {
  title: 'Admin — Overseas Property & Business Consultants',
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <RootLayout config={config} importMap={importMap} serverFunction={serverFunction}>
      {children}
    </RootLayout>
  );
}
