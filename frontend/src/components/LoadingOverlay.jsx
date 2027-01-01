import React, { useState, useEffect, useRef } from 'react';
import { API } from '../lib/api';

const LoadingDots = ({
  size = 40,
  color = 'var(--mythought-accent)',
  className,
}) => {
  const [dots, setDots] = useState([0, 0, 0]);

  useEffect(() => {
    const interval = setInterval(() => {
      setDots(prev => {
        const newDots = [...prev];
        newDots[0] = (newDots[0] + 1) % 4;
        newDots[1] = (newDots[1] + 1) % 4;
        newDots[2] = (newDots[2] + 1) % 4;
        return newDots;
      });
    }, 300);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className={className} style={{ width: size, height: size }}>
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            width: size / 3,
            height: size / 3,
            background: color,
            borderRadius: size / 6,
            margin: '0 var(--space-2)',
            transition: 'transform 0.3s ease',
            transform: dots[0] === 0 ? 'translateY(0)' : dots[1] === 0 ? 'translateY(' + (-size / 3) + 'px)' : 'translateY(' + (-size / 3 * 2) + 'px)',
          }}
        />
        <div
          style={{
            width: size / 3,
            height: size / 3,
            background: color,
            borderRadius: size / 6,
            margin: '0 var(--space-2)',
            transition: 'transform 0.3s ease',
            transform: dots[1] === 0 ? 'translateY(0)' : dots[2] === 0 ? 'translateY(' + (-size / 3) + 'px)' : 'translateY(' + (-size / 3 * 2) + 'px)',
          }}
        />
        <div
          style={{
            width: size / 3,
            height: size / 3,
            background: color,
            borderRadius: size / 6,
            transition: 'transform 0.3s ease',
            transform: dots[2] === 0 ? 'translateY(0)' : 'translateY(' + (-size / 3 * 2) + 'px)',
          }}
        />
      </div>
    </div>
  );
};

const LoadingElastic = ({ size = 40, color = 'var(--mythought-accent)', className }) => {
  const [state, setState] = useState({ x: 1, y: 1, bounce: 0 });

  useEffect(() => {
    let animationId;
    const animate = () => {
      setState(prev => {
        const newBounce = (prev.bounce + 1) % 6;
        const progress = newBounce / 6;
        const ease = progress < 0.5 ? progress * 2 : (1 - progress) * 2;
        const scale = 1 + 0.3 * Math.sin(progress * Math.PI * 2);
        return {
          x: 1,
          y: 1,
          bounce: newBounce,
        };
      });
      animationId = requestAnimationFrame(animate);
    };
    animate();
    return () => cancelAnimationFrame(animationId);
  }, []);

  return (
    <div className={className} style={{ width: size, height: size }}>
      <div
        style={{
          width: size / 3,
          height: size / 3,
          background: color,
          borderRadius: size / 6,
          margin: '0 var(--space-1)',
          display: 'inline-block',
          transform: `scale(${state.x}, ${state.y})`,
          transition: 'transform 0.15s ease',
        }}
      />
      <div
        style={{
          width: size / 3,
          height: size / 3,
          background: color,
          borderRadius: size / 6,
          margin: '0 var(--space-1)',
          display: 'inline-block',
          transform: `scale(${state.x}, ${state.y})`,
          transition: 'transform 0.15s ease',
        }}
      />
      <div
        style={{
          width: size / 3,
          height: size / 3,
          background: color,
          borderRadius: size / 6,
          margin: '0 var(--space-1)',
          display: 'inline-block',
          transform: `scale(${state.x}, ${state.y})`,
          transition: 'transform 0.15s ease',
        }}
      />
    </div>
  );
};

const LoadingLiquidFill = ({ size = 80, color = 'var(--mythought-accent)', className }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId;
    const animate = () => {
      setProgress(prev => {
        const newProgress = Math.min(prev + 0.02, 1);
        return newProgress;
      });
      rafId = requestAnimationFrame(animate);
    };
    animate();
    return () => cancelAnimationFrame(rafId);
  }, []);

  const svgColor = color === 'var(--mythought-accent)' ? '#FFC800' : color;

  return (
    <div className={className} style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%' }}>
        <defs>
          <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#FFC800;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#F5B300;stop-opacity:1" />
          </linearGradient>
        </defs>
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="url(#grad1)"
          style={{
            transform: `rotate(-90 50 50) translateY(${progress * 55}%)`,
            transition: `transform 0.1s linear`,
          }}
        />
      </svg>
    </div>
  );
};

const LoadingFoldingCube = ({ size = 40, color = 'var(--mythought-accent)', className }) => {
  const [state, setState] = useState({ rotation: 0 });

  useEffect(() => {
    let animationId;
    const animate = () => {
      setState(prev => {
        const newRotation = (prev.rotation + 15) % 360;
        return { rotation: newRotation };
      });
      animationId = requestAnimationFrame(animate);
    };
    animate();
    return () => cancelAnimationFrame(animationId);
  }, []);

  return (
    <div className={className} style={{
      width: size, height: size,
      position: 'relative',
      transform: `rotateZ(${state.rotation}deg)`
    }}>
      <div className="sk-folding-cube">
        <div className="sk-cube1 sk-cube"></div>
        <div className="sk-cube2 sk-cube"></div>
        <div className="sk-cube4 sk-cube"></div>
        <div className="sk-cube3 sk-cube"></div>
      </div>
    </div>
  );
};

const NumberCounter = ({
  endValue,
  duration = 2000,
  prefix = '',
  suffix = '',
  className,
}) => {
  const [current, setCurrent] = useState(0);
  const startTime = useRef(Date.now());

  useEffect(() => {
    const handleScroll = () => {
      const elapsed = Date.now() - startTime.current;
      const progress = Math.min(elapsed / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const currentValue = endValue * easeOut;
      setCurrent(currentValue);

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    };

    const update = () => {
      requestAnimationFrame(update);
    };

    // Start the animation
    requestAnimationFrame(update);

    // Cleanup on unmount or when endValue changes
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [endValue, duration]);

  return (
    <span className={className} style={{ color: 'var(--mythought-accent)' }}>
      {prefix}{current.toFixed(2)}{suffix}
    </span>
  );
};

export default function LoadingOverlay({
  show = true,
  loaderType = 'folding-cube',
  size = 80,
  onComplete,
}) {
  const [isLoading, setIsLoading] = useState(show);
  const [progress, setProgress] = useState(0);

  // Simulate loading - hide after 8 seconds max, or call onComplete
  useEffect(() => {
    let rafId;
    const animate = () => {
      setProgress(prev => Math.min(prev + 0.01, 1));
      rafId = requestAnimationFrame(animate);
    };
    animate();

    const timeout = setTimeout(() => {
      setIsLoading(false);
      if (onComplete) onComplete();
    }, 8000);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timeout);
    };
  }, [onComplete]);

  if (!isLoading) return null;

  const Color = 'var(--mythought-accent)';

  switch (loaderType) {
    case 'dots':
      return (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(5,5,7,0.8)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <LoadingDots size={size} color={Color} />
        </div>
      );
    case 'elastic':
      return (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(5,5,7,0.8)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <LoadingElastic size={size} color={Color} />
        </div>
      );
    case 'liquid':
      return (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(5,5,7,0.8)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <LoadingLiquidFill size={size} color={Color} />
        </div>
      );
    case 'counter':
      return (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(5,5,7,0.8)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
          }}
        >
          <h2 style={{ color: 'var(--mythought-text-dark)', margin: '0 0 var(--space-16)' }}>
            MY-Thought™
          </h2>
          <NumberCounter
            endValue={999}
            prefix="₹"
            suffix=""
            duration={3000}
            className="text-xl font-bold"
          />
          <p style={{ color: 'var(--mythought-text-dim)', fontSize: '0.875rem' }}>
            Loading products...
          </p>
        </div>
      );
    case 'folding-cube':
    default:
      return (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(5,5,7,0.8)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <LoadingFoldingCube size={size} color={Color} />
        </div>
      );
  }
};