import Image from 'next/image';
import React from 'react';

/** Brand wordmark shown on the Payload login screen (admin.components.graphics.Logo). */
export default function AdminLogo() {
  return (
    <Image
      src="/logo-dark.png"
      alt="Overseas Property & Business Consultants"
      width={1200}
      height={257}
      style={{ width: 'auto', height: '44px', objectFit: 'contain' }}
      priority
    />
  );
}
