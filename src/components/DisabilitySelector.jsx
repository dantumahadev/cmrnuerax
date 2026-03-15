import React from 'react';
import { motion } from 'framer-motion';
import { 
  Eye, 
  UserRound, 
  Accessibility, 
  ScanEye, 
  ChevronRight,
  ShieldCheck,
  Zap,
  Globe
} from 'lucide-react';

const DisabilitySelector = ({ onSelectMode }) => {
  const modes = [
    {
      id: 'blind',
      title: 'Blind Assist',
      desc: 'Smart auditory navigation and environment recognition.',
      icon: <Eye size={32} />,
      color: 'var(--accent-color)',
      gradient: 'var(--accent-gradient)'
    },
    {
      id: 'paralysis',
      title: 'Paralysis Sync',
      desc: 'Control your environment through advanced ocular tracking.',
      icon: <ScanEye size={32} />,
      color: '#AF52DE',
      gradient: 'linear-gradient(135deg, #AF52DE 0%, #FF2D55 100%)'
    },
    {
      id: 'caretaker',
      title: 'Caretaker AI',
      desc: 'Intelligent monitoring and emergency alert system.',
      icon: <UserRound size={32} />,
      color: '#FF9500',
      gradient: 'linear-gradient(135deg, #FF9500 0%, #FFCC00 100%)'
    },
    {
      id: 'general',
      title: 'General Access',
      desc: 'Standard medical dashboard and history tracking.',
      icon: <Accessibility size={32} />,
      color: '#8E8E93',
      gradient: 'linear-gradient(135deg, #8E8E93 0%, #636366 100%)'
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.6,
        ease: [0.16, 1, 0.3, 1]
      }
    }
  };

  return (
    <div className="selector-page">
      <nav className="navbar">
        <div className="nav-container">
          <div className="nav-logo">
            <div className="logo-icon" />
            <span>KRIAOS</span>
          </div>
          <div className="nav-links">
            <span>Vision</span>
            <span>Security</span>
            <button className="nav-btn">Get Started</button>
          </div>
        </div>
      </nav>

      <section className="hero-section">
        <div className="container">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="hero-content"
          >
            <h1 className="heading-l">
              Universal <span className="text-gradient">Autonomy</span>
            </h1>
            <p className="hero-subtitle">
              Redefining accessibility through intelligent vision and ambient technology.
              Designed for the humans who drive progress.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="modes-section">
        <div className="container">
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="modes-grid"
          >
            {modes.map((mode) => (
              <motion.div 
                key={mode.id}
                variants={itemVariants}
                className="mode-card glass-card"
                onClick={() => onSelectMode(mode.id)}
                whileHover={{ y: -8, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="card-icon" style={{ background: mode.gradient }}>
                  {mode.icon}
                </div>
                <div className="card-info">
                  <h3 className="heading-m">{mode.title}</h3>
                  <p>{mode.desc}</p>
                </div>
                <div className="card-footer">
                  <span className="learn-more">Launch Mode <ChevronRight size={18} /></span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="features-showcase section">
        <div className="container">
          <div className="showcase-grid">
            <div className="showcase-item">
              <ShieldCheck className="showcase-icon" />
              <h4>Privacy First</h4>
              <p>On-device processing ensures your biometric data never leaves your infrastructure.</p>
            </div>
            <div className="showcase-item">
              <Zap className="showcase-icon" />
              <h4>Zero Latency</h4>
              <p>Advanced neural engines optimized for real-time reactivity and feedback.</p>
            </div>
            <div className="showcase-item">
              <Globe className="showcase-icon" />
              <h4>Universal Sync</h4>
              <p>Connect seamlessly across mobile, desktop, and smart environment protocols.</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="container">
          <p>© 2026 KRIAOS. Intelligence for Everyone.</p>
        </div>
      </footer>

      <style>{`
        .selector-page {
          padding-top: 80px;
          min-height: 100vh;
        }

        .navbar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          height: 80px;
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          background: rgba(255, 255, 255, 0.85);
          border-bottom: 1px solid rgba(0, 0, 0, 0.08);
          z-index: 1000;
          display: flex;
          align-items: center;
        }

        .nav-container {
          width: 100%;
          max-width: 1400px;
          margin: 0 auto;
          padding: 0 2rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .nav-logo {
          display: flex;
          align-items: center;
          gap: 12px;
          font-weight: 800;
          font-size: 1.5rem;
          letter-spacing: -0.02em;
          font-family: var(--font-display);
        }

        .logo-icon {
          width: 32px;
          height: 32px;
          background: var(--accent-gradient);
          border-radius: 8px;
        }

        .nav-links {
          display: flex;
          align-items: center;
          gap: 32px;
          color: var(--text-secondary);
          font-weight: 500;
          font-size: 0.9rem;
        }

        .nav-btn {
          background: var(--text-primary);
          color: var(--bg-color);
          border: none;
          padding: 8px 18px;
          border-radius: 99px;
          font-weight: 600;
          font-size: 0.85rem;
        }

        .hero-section {
          padding: 6rem 0 4rem;
          text-align: center;
        }

        .hero-content {
          max-width: 800px;
          margin: 0 auto;
        }

        .hero-subtitle {
          margin-top: 1.5rem;
          font-size: 1.5rem;
          color: var(--text-secondary);
          font-weight: 400;
          line-height: 1.4;
        }

        .modes-section {
          padding-bottom: 8rem;
        }

        .modes-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(380px, 1fr));
          gap: 2rem;
        }

        .mode-card {
          padding: 2.5rem;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          transition: border-color 0.3s ease;
        }

        .mode-card:hover {
          border-color: rgba(255, 255, 255, 0.3);
        }

        .card-icon {
          width: 64px;
          height: 64px;
          border-radius: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          margin-bottom: 0.5rem;
          box-shadow: 0 10px 20px rgba(0,0,0,0.2);
        }

        .card-info h3 {
          margin-bottom: 0.5rem;
        }

        .card-info p {
          color: var(--text-secondary);
          font-size: 1.1rem;
        }

        .card-footer {
          margin-top: auto;
        }

        .learn-more {
          display: flex;
          align-items: center;
          gap: 4px;
          font-weight: 600;
          color: var(--accent-color);
          font-size: 1rem;
        }

        .showcase-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 4rem;
          text-align: center;
          border-top: 1px solid var(--border-color);
          padding-top: 6rem;
        }

        .showcase-icon {
          color: var(--text-tertiary);
          margin-bottom: 1.5rem;
          width: 40px;
          height: 40px;
        }

        .showcase-item h4 {
          font-size: 1.25rem;
          margin-bottom: 0.75rem;
        }

        .showcase-item p {
          color: var(--text-secondary);
        }

        .footer {
          padding: 4rem 0;
          border-top: 1px solid var(--border-color);
          text-align: center;
          color: var(--text-tertiary);
          font-size: 0.9rem;
        }

        @media (max-width: 768px) {
          .nav-links { display: none; }
          .modes-grid { grid-template-columns: 1fr; }
          .showcase-grid { grid-template-columns: 1fr; gap: 3rem; }
          .hero-section { padding: 4rem 0; }
        }
      `}</style>
    </div>
  );
};

export default DisabilitySelector;
