import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import Webcam from 'react-webcam';
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Eye, ShieldCheck, Activity, CheckCircle2 } from 'lucide-react';

const ParalysisBlinkMode = ({ onBack }) => {
    const webcamRef = useRef(null);
    const meterLRef = useRef(null);
    const meterRRef = useRef(null);
    const [faceLandmarker, setFaceLandmarker] = useState(null);
    const [message, setMessage] = useState("");
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [status, setStatus] = useState("Initializing Vision...");
    
    const tracker = useRef({ 
        leftDown: false, 
        rightDown: false, 
        lastAction: 0, 
        busy: false 
    });

    const grid = useMemo(() => [
        ['💧 WATER', '🍱 FOOD', '🚻 WASHROOM'],
        ['🏥 HEALTH', '😖 PAIN', '💊 MEDICINE'],
        ['✅ YES', '❌ NO', '🗑️ CLEAR']
    ], []);

    useEffect(() => {
        let mounted = true;
        const initAI = async () => {
            try {
                const filesetResolver = await FilesetResolver.forVisionTasks(
                    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
                );
                const landmarker = await FaceLandmarker.createFromOptions(filesetResolver, {
                    baseOptions: {
                        modelAssetPath: `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
                        delegate: "GPU"
                    },
                    outputFaceBlendshapes: true,
                    runningMode: "VIDEO",
                    numFaces: 1
                });
                if (mounted) {
                    setFaceLandmarker(landmarker);
                    setStatus("Eyes Active");
                }
            } catch (error) {
                console.error("AI Init Error:", error);
                if (mounted) setStatus("System Error");
            }
        };
        initAI();
        return () => { mounted = false; };
    }, []);

    const handleSelect = useCallback((index) => {
        if (tracker.current.busy) return;
        tracker.current.busy = true;

        const flatGrid = grid.flat();
        const action = flatGrid[index];
        const label = action.split(' ')[1] || action;

        if (action.includes('CLEAR')) {
            setMessage("");
        } else {
            setMessage(prev => (prev ? prev + " | " : "") + label);
            try {
                const utterance = new SpeechSynthesisUtterance("Requesting " + label);
                window.speechSynthesis.speak(utterance);
            } catch (e) {}
        }

        setSelectedIndex(0);

        setTimeout(() => {
            tracker.current.busy = false;
        }, 1200);
    }, [grid]);

    const currentIndexRef = useRef(0);
    useEffect(() => { currentIndexRef.current = selectedIndex; }, [selectedIndex]);

    useEffect(() => {
        if (!faceLandmarker) return;

        let animationFrame;
        const detect = (timestamp) => {
            const video = webcamRef.current?.video;
            if (video && video.readyState === 4) {
                const results = faceLandmarker.detectForVideo(video, timestamp);

                if (results.faceBlendshapes?.length > 0) {
                    const blendshapes = results.faceBlendshapes[0].categories;
                    const L = blendshapes.find(c => c.categoryName === "eyeBlinkLeft")?.score || 0;
                    const R = blendshapes.find(c => c.categoryName === "eyeBlinkRight")?.score || 0;

                    if (meterLRef.current) meterLRef.current.style.height = `${L * 100}%`;
                    if (meterRRef.current) meterRRef.current.style.height = `${R * 100}%`;

                    const THRESHOLD = 0.50; 
                    const RESET_VAL = 0.20; // When to consider eye is "up"
                    const COOLDOWN = 450;
                    const now = Date.now();

                    // State Tracking
                    if (L < RESET_VAL) tracker.current.leftDown = false;
                    if (R < RESET_VAL) tracker.current.rightDown = false;

                    if (!tracker.current.busy && (now - tracker.current.lastAction > COOLDOWN)) {
                        const total = grid.flat().length;

                        // ─── ACTION LOGIC ───
                        
                        // 1. SELECT (Both Eyes)
                        if (L > THRESHOLD && R > THRESHOLD) {
                            if (!tracker.current.leftDown && !tracker.current.rightDown) {
                                handleSelect(currentIndexRef.current);
                                tracker.current.leftDown = true;
                                tracker.current.rightDown = true;
                                tracker.current.lastAction = now;
                            }
                        } 
                        // 2. NAVIGATE (Clean Single Eye)
                        // We check if the other eye is definitely NOT closing (Must be below half threshold)
                        // this prevents desynced blinks from triggering Nav during a Select attempt.
                        else if (L > THRESHOLD && R < 0.25 && !tracker.current.leftDown) {
                            setSelectedIndex(prev => (prev - 1 + total) % total);
                            tracker.current.leftDown = true;
                            tracker.current.lastAction = now;
                        }
                        else if (R > THRESHOLD && L < 0.25 && !tracker.current.rightDown) {
                            setSelectedIndex(prev => (prev + 1) % total);
                            tracker.current.rightDown = true;
                            tracker.current.lastAction = now;
                        }
                    }
                }
            }
            animationFrame = requestAnimationFrame(detect);
        };

        animationFrame = requestAnimationFrame(detect);
        return () => cancelAnimationFrame(animationFrame);
    }, [faceLandmarker, handleSelect, grid]);

    return (
        <div className="paralysis-page">
            <header className="page-header">
                <button className="glass-button back-nav" onClick={onBack}>
                    <X size={20} /> Exit Interface
                </button>
                <div className="status-badge">
                    <div className={`status-dot ${status.includes('Active') ? 'ready' : ''}`} />
                    <span>{status}</span>
                </div>
            </header>

            <main className="content-grid">
                <section className="vision-column">
                    <div className="webcam-card glass-card">
                        <div className="webcam-wrapper">
                            <Webcam
                                ref={webcamRef}
                                audio={false}
                                className="webcam-feed"
                                mirrored
                                videoConstraints={{ width: 640, height: 480, facingMode: "user" }}
                            />
                            <div className="hud-meters">
                                <div className="hud-meter">
                                    <div className="meter-label">L-IRIS</div>
                                    <div className="meter-track"><div ref={meterLRef} className="meter-fill" /></div>
                                </div>
                                <div className="hud-meter">
                                    <div className="meter-label">R-IRIS</div>
                                    <div className="meter-track"><div ref={meterRRef} className="meter-fill" /></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="output-card glass-card">
                        <div className="card-tag"><Activity size={12} /> BIOMETRIC RESPONSE</div>
                        <AnimatePresence mode="wait">
                            <motion.div 
                                key={message}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="output-text"
                            >
                                {message || "Standing by for ocular signals..."}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </section>

                <section className="control-column">
                    <div className="interaction-grid">
                        {grid.flat().map((item, idx) => (
                            <motion.div
                                key={idx}
                                className={`grid-card glass-card ${selectedIndex === idx ? 'active' : ''}`}
                                animate={selectedIndex === idx ? {
                                    scale: 1.05,
                                    backgroundColor: 'rgba(0, 122, 255, 0.25)',
                                    borderColor: 'rgba(0, 122, 255, 0.5)'
                                } : {
                                    scale: 1,
                                    backgroundColor: 'rgba(255, 255, 255, 0.4)',
                                    borderColor: 'rgba(0, 0, 0, 0.05)'
                                }}
                            >
                                <span className="item-label">{item}</span>
                                {selectedIndex === idx && (
                                    <motion.div 
                                        layoutId="box-glow" 
                                        className="box-glow"
                                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                                    />
                                )}
                            </motion.div>
                        ))}
                    </div>
                </section>
            </main>

            <footer className="page-footer">
                <div className="gesture-hint">
                    <span className="keycap">L</span> Prev
                </div>
                <div className="gesture-hint">
                    <span className="keycap">R</span> Next
                </div>
                <div className="gesture-hint select">
                    <span className="keycap">LR</span> SELECT ITEM
                </div>
            </footer>

            <style>{`
                .paralysis-page {
                    min-height: 100vh;
                    padding: 2.5rem;
                    display: flex;
                    flex-direction: column;
                    background: var(--bg-color);
                    color: var(--text-primary);
                }
                .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 3rem; }
                .status-badge { display: flex; align-items: center; gap: 10px; padding: 8px 16px; background: rgba(0,0,0,0.03); border-radius: 99px; font-size: 0.75rem; font-weight: 800; border: 1px solid rgba(0,0,0,0.05); }
                .status-dot { width: 8px; height: 8px; background: #FF453A; border-radius: 50%; }
                .status-dot.ready { background: #34C759; box-shadow: 0 0 10px #34C759; }

                .content-grid { display: grid; grid-template-columns: 440px 1fr; gap: 4rem; flex: 1; max-width: 1500px; margin: 0 auto; width: 100%; }

                .vision-column { display: flex; flex-direction: column; gap: 2rem; }
                .webcam-card { padding: 1.5rem; overflow: hidden; }
                .webcam-wrapper { position: relative; width: 100%; aspect-ratio: 4/3; border-radius: 20px; overflow: hidden; background: #e0e0e0; }
                .webcam-feed { width: 100%; height: 100%; object-fit: cover; }
                
                .hud-meters { position: absolute; right: 1.5rem; top: 1.5rem; bottom: 1.5rem; display: flex; gap: 12px; }
                .hud-meter { display: flex; flex-direction: column; align-items: center; gap: 8px; }
                .meter-track { flex: 1; width: 5px; background: rgba(0,0,0,0.05); border-radius: 3px; overflow: hidden; position: relative; }
                .meter-fill { position: absolute; bottom: 0; width: 100%; background: #007AFF; box-shadow: 0 0 10px rgba(0, 122, 255, 0.3); transition: height 0.05s linear; }
                .meter-label { font-size: 0.6rem; font-weight: 900; color: rgba(0,0,0,0.2); }

                .output-card { padding: 2rem; }
                .card-tag { font-size: 0.7rem; font-weight: 800; color: var(--text-tertiary); margin-bottom: 1rem; display: flex; align-items: center; gap: 8px; }
                .output-text { font-size: 1.5rem; font-weight: 700; }

                .interaction-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; height: 100%; }
                .grid-card { position: relative; display: flex; align-items: center; justify-content: center; border-radius: 32px; padding: 2rem; cursor: pointer; }
                .item-label { font-size: 1.4rem; font-weight: 800; text-align: center; }
                .box-glow { position: absolute; inset: -3px; border: 3px solid #007AFF; border-radius: 35px; z-index: 10; pointer-events: none; }

                .page-footer { display: flex; justify-content: center; gap: 3rem; padding: 2rem 0; }
                .gesture-hint { display: flex; align-items: center; gap: 12px; font-weight: 700; color: var(--text-secondary); font-size: 0.9rem; }
                .gesture-hint.select { color: #007AFF; }
                .keycap { background: rgba(0,0,0,0.05); width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; color: var(--text-primary); }

                @media (max-width: 1100px) {
                    .content-grid { grid-template-columns: 1fr; }
                    .vision-column { order: 1; }
                    .paralysis-page { padding: 1.5rem; }
                }
            `}</style>
        </div>
    );
};

export default ParalysisBlinkMode;
