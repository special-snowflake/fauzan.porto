'use client';

import { useState } from 'react';
import IridescentCanvas from '@/components/IridescentCanvas';

/**
 * Iridescent hero backdrop — the only chromatic surface in the system.
 *
 * Layered: the CSS .iridescent__layer spans are a static fallback (no WebGL,
 * before hydration, or after a lost GL context); the WebGL shader canvas renders
 * the true liquid iridescence on top of them; the veil keeps the white headline
 * legible. Once the canvas has painted a frame the fallback layers are switched
 * off (`--live`), so their 70px blurs and drift animations stop costing GPU.
 */
const IridescentBackdrop = () => {
  const [live, setLive] = useState(false);

  return (
    <div className={`iridescent${live ? ' iridescent--live' : ''}`} aria-hidden="true">
      <span className="iridescent__layer iridescent__layer--sage" />
      <span className="iridescent__layer iridescent__layer--amber" />
      <span className="iridescent__layer iridescent__layer--oxblood" />
      <IridescentCanvas onReady={setLive} />
      <span className="iridescent__veil" />
    </div>
  );
};

export default IridescentBackdrop;
