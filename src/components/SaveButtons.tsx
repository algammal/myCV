'use client';

import { useState } from 'react';

/** Take the résumé away: the browser's own PDF, or a picture of the page. */
export default function SaveButtons() {
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle');

  const saveImage = async () => {
    setState('busy');
    try {
      const { default: html2canvas } = await import('html2canvas');
      const canvas = await html2canvas(document.querySelector<HTMLElement>('.sheet')!, { backgroundColor: '#ffffff', scale: 2, logging: false });
      const link = document.createElement('a');
      link.download = 'Ahmed-Nader-Al-Gammal-CV.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
      setState('idle');
    } catch {
      setState('failed');
    }
  };

  return (
    <div className="save">
      <button type="button" className="btn btn-coin" onClick={() => window.print()}>Save as PDF</button>
      <button type="button" className="btn btn-line" onClick={saveImage} disabled={state === 'busy'}>{state === 'busy' ? 'Saving…' : 'Save as image'}</button>
      {state === 'failed' && <p role="alert">The image could not be made. Save as PDF instead.</p>}
    </div>
  );
}
