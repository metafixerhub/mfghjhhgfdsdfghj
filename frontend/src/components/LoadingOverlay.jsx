import React, { useState, useEffect } from 'react';

const LoadingFoldingCube = ({ size = 40, color = '#FACC15', className }) => {
  return (
    <div className={className} style={{ width: size, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="sk-folding-cube" style={{ transform: 'scale(1.2)' }}>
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
  size = 60,
  onComplete,
}) {
  const [isLoading, setIsLoading] = useState(show);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setIsLoading(false);
      if (onComplete) onComplete();
    }, 4000);

    return () => clearTimeout(timeout);
  }, [onComplete]);

  if (!isLoading) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(11, 16, 32, 0.9)',
        backdropFilter: 'blur(10px)',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '24px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#F8FAFC', fontWeight: 800, fontSize: '1.4rem' }}>
        <img src="/logo.jpg" alt="MYThought" style={{ width: 38, height: 38, borderRadius: 10, objectFit: 'cover' }} />
        <span>MY</span><span style={{ color: '#FACC15' }}>Thought</span>
      </div>
      <LoadingFoldingCube size={size} color="#FACC15" />
    </div>
  );
}
