'use client';
import Link from 'next/link';
import React from 'react';

export default function FormSubmissionsNavLink() {
  return (
    <Link
      href="/admin/form-submissions"
      style={{ display: 'block', padding: '0.5rem 1rem', fontSize: '0.8125rem' }}
    >
      Form Submissions Dashboard
    </Link>
  );
}
