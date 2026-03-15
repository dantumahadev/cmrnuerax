import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import DisabilitySelector from './components/DisabilitySelector';
import BlindMode from './components/BlindMode';
import GeneralMode from './components/GeneralMode';
import ParalysisBlinkMode from './components/ParalysisBlinkMode';
import CaretakerMode from './components/CaretakerMode';
import TubesBackground from './components/TubesBackground';

const TARGET_URL = "https://www.jotform.com/agent/019a4add964b79f3aa038b973d1fea25967d";

function App() {
  const [currentMode, setCurrentMode] = useState(null);
  const [globalTapCount, setGlobalTapCount] = useState(0);

  // Memoize mode setter to avoid child re-renders
  const handleSetMode = useCallback((mode) => {
    setCurrentMode(mode);
  }, []);

  // Global Triple Tap listener for Blind Mode redirection
  useEffect(() => {
    if (globalTapCount === 0) return;
    
    const timer = setTimeout(() => {
      setGlobalTapCount(0);
    }, 1000); // 1s window for triple tap

    if (globalTapCount >= 3) {
      if (currentMode === 'blind') {
        console.log("Triple tap confirmed. Redirecting to protocol...");
        window.location.href = TARGET_URL;
      }
      setGlobalTapCount(0);
    }

    return () => clearTimeout(timer);
  }, [globalTapCount, currentMode]);

  const handleGlobalTap = (e) => {
    // Check if clicking an interactive element
    const isInteractive = e.target.closest('button, a, input, [role="button"], canvas');
    if (isInteractive) return;

    setGlobalTapCount(prev => prev + 1);
    
    // Haptic feedback for tactile modes
    if (navigator.vibrate) {
      navigator.vibrate(50);
    }
  };

  // Render content based on state
  const content = useMemo(() => {
    switch (currentMode) {
      case 'blind':
        return <BlindMode key="blind" onBack={() => handleSetMode(null)} />;
      case 'general':
        return <GeneralMode key="general" mode="general" onBack={() => handleSetMode(null)} />;
      case 'paralysis':
        return <ParalysisBlinkMode key="paralysis" onBack={() => handleSetMode(null)} />;
      case 'caretaker':
        return <CaretakerMode key="caretaker" onBack={() => handleSetMode(null)} />;
      default:
        return <DisabilitySelector key="selector" onSelectMode={handleSetMode} />;
    }
  }, [currentMode, handleSetMode]);

  return (
    <div className="app-root" onPointerDown={handleGlobalTap}>
      <TubesBackground />
      
      <main className="content-layer">
        <AnimatePresence mode="wait">
          {/* Keyed motion div ensures smooth animation between modes */}
          <motion.div
            key={currentMode || 'home'}
            initial={{ opacity: 0, y: 10, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 1.01 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="view-wrapper"
          >
            {content}
          </motion.div>
        </AnimatePresence>
      </main>

      <style>{`
        .app-root {
          min-height: 100vh;
          width: 100%;
          background: var(--bg-color);
          color: var(--text-primary);
          overflow-x: hidden;
          position: relative;
        }

        .content-layer {
          position: relative;
          z-index: 10;
          width: 100%;
          min-height: 100vh;
        }

        .view-wrapper {
          width: 100%;
          min-height: 100vh;
        }

        /* Prevent scroll jitters on mode transition */
        .app-root, body {
           overflow-y: auto;
           scrollbar-gutter: stable;
        }

        ::selection {
          background: rgba(0, 122, 255, 0.4);
          color: white;
        }
      `}</style>
    </div>
  );
}

export default App;
