import React, { useEffect, useRef, memo } from 'react';

const TubesBackground = memo(({ className = "" }) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    let app = null;

    const init = async () => {
      try {
        // Use a more stable CDN or local version if possible. 
        // For now, we'll keep the library but add robust error handling and cleanup.
        const module = await import('https://cdn.jsdelivr.net/npm/threejs-components@0.0.19/build/cursors/tubes1.min.js');
        const TubesCursor = module.default;

        if (!mounted || !canvasRef.current) return;

        app = TubesCursor(canvasRef.current, {
          tubes: {
            colors: ["#007AFF", "#5856D6", "#AF52DE"], // Apple Accent Colors
            lights: {
              intensity: 150,
              colors: ["#007AFF", "#34C759", "#FF2D55", "#5856D6"]
            }
          }
        });

      } catch (e) {
        console.error("Tubes init failed, falling back to static aura", e);
      }
    };

    init();

    return () => {
      mounted = false;
      // Many of these canvas-based cursor libraries don't expose a destroy() 
      // but we should at least clear the canvas reference.
      if (app && app.destroy) app.destroy();
    };
  }, []);

  return (
    <div 
      ref={containerRef}
      className={`background-engine ${className}`}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: -1,
        background: 'var(--bg-color)',
        overflow: 'hidden',
        pointerEvents: 'none' // Ensure clicks pass through to App.jsx global listener
      }}
    >
      <canvas 
        ref={canvasRef} 
        style={{ width: '100%', height: '100%', display: 'block' }}
      />
      {/* Fallback ambient aura if WebGL fails */}
      <div className="ambient-aura" />
      
      <style>{`
        .ambient-aura {
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at 50% -20%, rgba(0, 122, 255, 0.1), transparent 70%);
          filter: blur(80px);
          opacity: 0.3;
          z-index: -1;
        }
        .background-engine canvas {
          opacity: 0.15;
          filter: blur(10px);
        }
      `}</style>
    </div>
  );
});

export default TubesBackground;
