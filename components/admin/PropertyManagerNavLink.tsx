'use client';
import Link from 'next/link';
import React from 'react';

export default function PropertyManagerNavLink() {
  return (
    <Link
      href="/admin/property-manager"
      style={{ display: 'block', padding: '0.5rem 1rem', fontSize: '0.8125rem' }}
    >
      Property Manager (Country → City)
    </Link>
  );
}
