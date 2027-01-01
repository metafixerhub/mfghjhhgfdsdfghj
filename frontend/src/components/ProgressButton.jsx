import React, { useEffect, useState } from 'react';

export default function ProgressButton({
  loading = false,
  children,
  loadingText = 'Working...',
  className = '',
  style = {},
  ...rest
}) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!loading) { setProgress(0); return; }
    setProgress(5);
    const t = setInterval(() => {
      setProgress((p) => {
        if (p >= 90) return p;
        // ease toward 90%
        const next = p + (90 - p) * 0.08;
        return Math.min(90, next);
      });
    }, 200);
    return () => clearInterval(t);
  }, [loading]);

  // When loading finishes, snap to 100% briefly
  useEffect(() => {
    if (!loading && progress > 0) {
      setProgress(100);
      const t = setTimeout(() => setProgress(0), 400);
      return () => clearTimeout(t);
    }
  }, [loading]);

  return (
    <button
      className={'progress-btn ' + className}
      style={{ position: 'relative', overflow: 'hidden', ...style }}
      disabled={loading || rest.disabled}
      {...rest}
    >
      {loading && (
        <span
          className="progress-btn-bar"
          style={{ width: progress + '%' }}
          aria-hidden="true"
        />
      )}
      <span className="progress-btn-label">
        {loading ? loadingText : children}
      </span>
    </button>
  );
}
