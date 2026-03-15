import React from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, ArrowLeft, ExternalLink, ShieldCheck, HeartPulse } from 'lucide-react';

const GeneralMode = ({ mode, onBack }) => {
  const WHATSAPP_URL = "https://ig.me/m/dsgsmahadev";
  const PARALYSIS_URL = "https://ai.studio/apps/drive/1ladhC0f6mc-QOZ8_z_f1VCURepOe4gUP?fullscreenApplet=true";

  const handleRedirect = () => {
    if (mode === 'paralysis') {
      window.location.href = PARALYSIS_URL;
    } else {
      window.location.href = WHATSAPP_URL;
    }
  };

  const isParalysis = mode === 'paralysis';
  const title = isParalysis ? "Paralysis Assist" : "General Medical Support";
  const buttonText = isParalysis ? "Launch Intelligence Engine" : "Connect with Support AI";

  return (
    <div className="general-page">
      <header className="page-header">
        <button className="glass-button back-btn" onClick={onBack}>
          <ArrowLeft size={20} /> Exit
        </button>
      </header>

      <main className="page-content">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="support-card glass-card"
        >
          <div className="icon-wrapper">
             {isParalysis ? <HeartPulse size={48} className="pulse-icon" /> : <MessageCircle size={48} className="chat-icon" />}
          </div>
          
          <h1 className="heading-m">{title}</h1>
          <p className="desc-text">
            {isParalysis 
              ? "Access our advanced eye-tracking and environmental control interface for full autonomy management."
              : "Direct secure channel to our medical assistance team. Real-time response and telemetry sync active."
            }
          </p>

          <button className="primary-launch-btn" onClick={handleRedirect}>
            {buttonText} <ExternalLink size={18} />
          </button>

          <div className="security-badges">
            <div className="badge">
              <ShieldCheck size={14} /> End-to-End Encrypted
            </div>
          </div>
        </motion.div>
      </main>

      <footer className="page-footer">
        <p>Telehealth services provided by KRIA Intelligence Network</p>
      </footer>

      <style>{`
        .general-page {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          background: var(--bg-color);
          position: relative;
        }

        .page-header {
          padding: 2rem;
          z-index: 10;
        }

        .back-btn {
          padding: 10px 20px !important;
        }

        .page-content {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem;
        }

        .support-card {
          max-width: 540px;
          width: 100%;
          padding: 4rem 3rem;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2rem;
        }

        .icon-wrapper {
          width: 100px;
          height: 100px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--accent-color);
        }

        .pulse-icon {
          animation: heartBeat 2s infinite cubic-bezier(0.215, 0.61, 0.355, 1);
        }

        @keyframes heartBeat {
          0% { transform: scale(0.95); }
          5% { transform: scale(1.1); }
          10% { transform: scale(0.95); }
          15% { transform: scale(1.1); }
          30% { transform: scale(0.95); }
          100% { transform: scale(0.95); }
        }

        .desc-text {
          font-size: 1.15rem;
          color: var(--text-secondary);
          line-height: 1.6;
        }

        .primary-launch-btn {
          width: 100%;
          background: var(--text-primary);
          color: var(--bg-color);
          border: none;
          padding: 20px;
          border-radius: 16px;
          font-weight: 700;
          font-size: 1.1rem;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          cursor: pointer;
          transition: transform 0.2s, background 0.2s;
        }

        .primary-launch-btn:hover {
          opacity: 0.9;
          transform: translateY(-2px);
        }

        .primary-launch-btn:active {
          transform: translateY(0);
        }

        .security-badges {
          margin-top: 1rem;
        }

        .badge {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--text-tertiary);
          text-transform: uppercase;
          letter-spacing: 0.1em;
        }

        .page-footer {
          padding: 3rem;
          text-align: center;
          color: var(--text-tertiary);
          font-size: 0.85rem;
          font-weight: 600;
        }
      `}</style>
    </div>
  );
};

export default GeneralMode;
