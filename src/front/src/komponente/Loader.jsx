import React from 'react';
import './Loader.css';

export default function Loader({ text = 'Učitavanje…', size = 32 }) {
  return (
    <div className="Loader-root" role="status" aria-live="polite">
      <div
        className="Loader-spinner"
        style={{ width: size, height: size, borderWidth: Math.max(3, Math.floor(size / 12)) }}
        aria-hidden="true"
      />
      {text && <div className="Loader-text">{text}</div>}
    </div>
  );
}

// Centering wrapper for consistent, centered loaders in any container
export function CenteredLoader({ text = 'Učitavanje…', size = 32, minHeight = 200 }) {
  return (
    <div className="Loader-center" style={{ minHeight }}>
      <Loader text={text} size={size} />
    </div>
  );
}
