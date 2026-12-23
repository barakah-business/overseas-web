import Image from 'next/image';
import React from 'react';

/** Brand swoosh mark for compact admin placements (admin.components.graphics.Icon). */
export default function AdminIcon() {
  return (
    <Image
      src="/logo-mark.png"
      alt=""
      width={600}
      height={407}
      style={{ width: 'auto', height: '32px', objectFit: 'contain' }}
    />
  );
}
