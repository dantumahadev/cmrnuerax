import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Mic } from 'lucide-react';

const BlindMode = ({ onBack }) => {
    const [tapCount, setTapCount] = useState(0);

    const TARGET_URL = "https://www.jotform.com/agent/019a4add964b79f3aa038b973d1fea25967d";

    useEffect(() => {
        let timer;
        if (tapCount > 0) {
            timer = setTimeout(() => {
                setTapCount(0);
            }, 1000);
        }
        return () => clearTimeout(timer);
    }, [tapCount]);

    useEffect(() => {
        if (tapCount >= 3) {
            window.location.href = TARGET_URL;
        }
    }, [tapCount]);

    const handleTap = useCallback(() => {
        setTapCount(prev => prev + 1);
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }

        const utterance = new SpeechSynthesisUtterance((tapCount + 1).toString());
        // Set speech speed slightly higher for accessibility responsiveness
        utterance.rate = 1.2;
        window.speechSynthesis.speak(utterance);
    }, [tapCount]);

    return (
        <div
            className="blind-mode"
            onClick={handleTap}
            role="button"
            tabIndex={0}
            aria-label="Blind Mode Active. Tap anywhere three times quickly to activate voice assistant."
        >
            {/* Elegant Background Animation */}
            <div className="background-glow" />
            
            <header className="blind-header">
                <button 
                  className="glass-button back-btn" 
                  onClick={(e) => { e.stopPropagation(); onBack(); }}
                >
                    <ArrowLeft size={20} /> Exit
                </button>
            </header>

            <div className="blind-content">
                <motion.div 
                    className="visual-indicator"
                    animate={{ 
                        scale: [1, 1.2, 1],
                        opacity: [0.3, 0.6, 0.3]
                    }}
                    transition={{ 
                        duration: 3, 
                        repeat: Infinity,
                        ease: "easeInOut"
                    }}
                >
                    <Mic size={120} className="mic-icon" />
                </motion.div>

                <h1 className="heading-m">Blind Mode</h1>
                <p className="instruction-text">Triple-tap to launch Intelligence</p>
                
                <AnimatePresence>
                    {tapCount > 0 && (
                        <motion.div 
                            key={tapCount}
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 1.5, opacity: 0 }}
                            className="tap-pill"
                        >
                            {tapCount}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <footer className="blind-footer">
                <p>System is monitoring audio and tactile input</p>
            </footer>

            <style>{`
                .blind-mode {
                    position: fixed;
                    inset: 0;
                    background: var(--bg-color);
                    color: var(--text-primary);
                    display: flex;
                    flex-direction: column;
                    z-index: 1000;
                    cursor: pointer;
                    overflow: hidden;
                    user-select: none;
                }

                .background-glow {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    width: 100vw;
                    height: 100vw;
                    background: radial-gradient(circle, rgba(0, 122, 255, 0.15) 0%, transparent 70%);
                    pointer-events: none;
                }

                .blind-header {
                    padding: 2rem;
                    position: relative;
                    z-index: 10;
                }

                .blind-content {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    text-align: center;
                    gap: 1.5rem;
                    position: relative;
                    z-index: 5;
                }

                .visual-indicator {
                    width: 280px;
                    height: 280px;
                    background: rgba(0, 122, 255, 0.05);
                    border: 1px solid rgba(0, 122, 255, 0.2);
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-bottom: 2rem;
                }

                .mic-icon {
                    color: var(--accent-color);
                    filter: drop-shadow(0 0 20px var(--accent-color));
                }

                .instruction-text {
                    font-size: 1.2rem;
                    color: var(--text-secondary);
                    font-weight: 500;
                }

                .tap-pill {
                    margin-top: 2rem;
                    font-size: 6rem;
                    font-weight: 800;
                    color: white;
                    text-shadow: 0 0 40px var(--accent-color);
                }

                .blind-footer {
                    padding: 3rem;
                    text-align: center;
                    color: var(--text-tertiary);
                    font-size: 0.9rem;
                    font-weight: 600;
                    letter-spacing: 0.05em;
                }

                .back-btn {
                    padding: 10px 20px !important;
                }
            `}</style>
        </div>
    );
};

export default BlindMode;
