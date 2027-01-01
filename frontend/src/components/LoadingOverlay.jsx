import React, { useState, useEffect } from 'react';

const LoadingFoldingCube = ({ size = 40, color = '#FACC15', className }) => {
  return (
    <div
      className={className}
      style={{
        width: size,
        height: size,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div className="sk-folding-cube">
        <div className="sk-cube1 sk-cube" style={{ '--cube-color': color }}></div>
        <div className="sk-cube2 sk-cube" style={{ '--cube-color': color }}></div>
        <div className="sk-cube4 sk-cube" style={{ '--cube-color': color }}></div>
        <div className="sk-cube3 sk-cube" style={{ '--cube-color': color }}></div>
      </div>
    </div>
  );
};

export default function LoadingOverlay({
  show = true,
  size = 64,
  onComplete,
}) {
  const [visible, setVisible] = useState(show);

  useEffect(() => {
    setVisible(show);
  }, [show]);

  useEffect(() => {
    if (!show) return;
    const timeout = setTimeout(() => {
      setVisible(false);
      if (onComplete) onComplete();
    }, 4500);

    return () => clearTimeout(timeout);
  }, [show, onComplete]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-label="Loading"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(11, 16, 32, 0.88)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '20px',
      }}
    >
      <LoadingFoldingCube size={size} color="#FACC15" />
    </div>
  );
}
