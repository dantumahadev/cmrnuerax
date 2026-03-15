import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Heart, 
  Activity, 
  Clock, 
  ShieldAlert, 
  FileText, 
  ArrowLeft, 
  Plus, 
  CheckCircle2, 
  AlertTriangle,
  Send,
  Download,
  Stethoscope,
  ChevronRight,
  Database,
  Search,
  Settings,
  User,
  Hospital,
  ArrowRight,
  ClipboardCheck,
  Zap,
  TrendingUp,
  BarChart3,
  Info,
  ShieldCheck,
  Stethoscope as TriageIcon,
  Bluetooth
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';

const RISK_DATA = [
    { time: '08:00', surge: 20, icu: 10 },
    { time: '10:00', surge: 45, icu: 25 },
    { time: '12:00', surge: 78, icu: 45 },
    { time: '14:00', surge: 65, icu: 55 },
    { time: '16:00', surge: 88, icu: 75 },
    { time: '18:00', surge: 92, icu: 82 },
    { time: '20:00', surge: 85, icu: 90 },
];

const PROBABILITY_FACTORS = [
    { name: 'Respiratory', value: 85, color: '#FF453A' },
    { name: 'Cardiac', value: 62, color: '#5856D6' },
    { name: 'Geriatric', value: 45, color: '#34C759' },
    { name: 'Trauma', value: 30, color: '#FF9500' },
];

const API = 'http://localhost:8000';

/* ─── Severity badge ──────────────────────────────────────────────────────── */
const SeverityBadge = ({ level }) => {
    const map = {
        stable: { bg: 'rgba(52, 199, 89, 0.15)', color: '#34C759', label: 'Stable' },
        monitor: { bg: 'rgba(255, 159, 10, 0.15)', color: '#FF9F0A', label: 'Monitor' },
        warning: { bg: 'rgba(255, 149, 0, 0.15)', color: '#FF9500', label: 'Warning' },
        critical: { bg: 'rgba(255, 69, 58, 0.15)', color: '#FF453A', label: 'Critical' },
    };
    const s = map[level] || map.stable;
    return (
        <span className="severity-badge" style={{ background: s.bg, color: s.color }}>
            {s.label}
        </span>
    );
};

/* ─── Recovery Tracker ─────────────────────────────────────────────────────── */
const RecoveryTracker = ({ chat, totalSteps = 5 }) => {
    const answeredCount = chat.filter(m => m.role === 'patient').length;
    const progress = Math.min(Math.round((answeredCount / totalSteps) * 100), 100);
    const hasWarnings = chat.some(m => m.severity === 'warning' || m.severity === 'critical');

    return (
        <div className="recovery-tracker glass-card">
            <div className="tracker-header">
                <span className="tracker-title"><Activity size={18} /> Recovery Progress</span>
                <span className={`tracker-status ${hasWarnings ? 'alert' : 'stable'}`}>
                    {hasWarnings ? 'NEEDS ATTENTION' : 'ON TRACK'}
                </span>
            </div>

            <div className="progress-container">
                <motion.div 
                    className="progress-bar"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                />
            </div>

            <div className="tracker-footer">
                <span>Phase: Post-Op Care</span>
                <span className="percentage">{progress}%</span>
            </div>
        </div>
    );
};

/* ─── Project Sentinel: Consensus Board ───────────────────────────────────── */
const ConsensusBoard = ({ consensus }) => (
    <div className="consensus-board">
        {consensus?.map((c, i) => (
            <div key={i} className={`consensus-node ${c.status.toLowerCase()}`}>
                <span className="node-agent">{c.agent}</span>
                <span className="node-status">{c.status}</span>
            </div>
        ))}
    </div>
);

/* ─── Project Sentinel: Audit Seal ────────────────────────────────────────── */
const AuditSeal = ({ seal }) => (
    <div className="audit-seal-box">
        <ShieldCheck size={10} />
        <span className="seal-text">SHA-256 SEAL: {seal?.substring(0, 16).toUpperCase()}...</span>
    </div>
);

/* ─── Medication pill ─────────────────────────────────────────────────────── */
const MedPill = ({ med, index }) => (
    <motion.div 
        key={index}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.1 }}
        className="med-pill glass-card"
    >
        <div className="med-header">
            <span className="med-name">{med.name}</span>
            <span className="med-dosage">{med.dosage}</span>
        </div>
        <div className="med-details">
            <Clock size={12} /> {med.frequency} • {med.timing?.join(', ')}
        </div>
        {med.with_food && <div className="med-food-tag">Take with food</div>}
        {med.notes && <div className="med-note"><AlertTriangle size={12} /> {med.notes}</div>}
    </motion.div>
);

/* ─── Reusable Upload + Textarea field ────────────────────────────────────── */
function UploadField({ label = "Clinical Data", hint, placeholder, rows, value, onChange, onData, onError }) {
    const [drag, setDrag] = useState(false);
    const [busy, setBusy] = useState(false);
    const [fileName, setFileName] = useState('');
    const ref = useRef(null);

    const upload = async (file) => {
        if (!file) return;
        setBusy(true); setFileName(''); onError('');
        try {
            const fd = new FormData();
            fd.append('file', file);
            const res = await fetch(`${API}/caretaker/extract`, { method: 'POST', body: fd });
            const data = await res.json();
            if (!res.ok) throw new Error(data.detail || 'Extraction failed');
            if (onData) onData(data);
            else onChange(data.raw_text || '');
            setFileName(file.name);
        } catch (e) {
            onError(`${label}: ${e.message}`);
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="upload-field">
            <div
                className={`drop-zone ${drag ? 'drag' : ''} ${fileName ? 'success' : ''}`}
                onDragOver={e => { e.preventDefault(); setDrag(true); }}
                onDragLeave={() => setDrag(false)}
                onDrop={e => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files[0]); }}
                onClick={() => ref.current?.click()}
            >
                <input ref={ref} type="file" accept=".pdf,.jpg,.jpeg,.png,.webp"
                    style={{ display: 'none' }} onChange={e => upload(e.target.files[0])} />

                {busy ? (
                    <div className="busy-state">
                        <div className="mini-spinner" />
                        <span>Extracting data...</span>
                    </div>
                ) : fileName ? (
                    <div className="file-state">
                        <CheckCircle2 size={18} color="#34C759" />
                        <span className="file-name">{fileName}</span>
                        <span className="replace-text">Click to replace</span>
                    </div>
                ) : (
                    <div className="idle-state">
                        <div className="plus-icon"><Plus size={20} /></div>
                        <span>{hint}</span>
                    </div>
                )}
            </div>

            <textarea
                rows={rows}
                placeholder={placeholder}
                value={value}
                className="upload-textarea"
                onChange={e => onChange(e.target.value)}
            />
        </div>
    );
}

/* ─── Orchestration Simulation Component ───────────────────────────────────── */
function OrchestrationSimulation({ department, onComplete }) {
    const [step, setStep] = useState(0);
    const [logs, setLogs] = useState([]);

    const steps = [
        { title: 'Orchestrator', icon: <Database />, log: 'Analyzing medical data & routing to specialist...' },
        { title: `${department}`, icon: <Stethoscope />, log: `Reviewing ${department} surgery procedure...` },
        { title: 'Planner AI', icon: <Activity />, log: 'Establishing normal recovery baselines...' },
        { title: 'Caretaker Core', icon: <ShieldAlert />, log: 'Initializing patient monitoring engine...' },
        { title: 'Interface', icon: <Plus />, log: 'Synchronizing interactive check-in system...' }
    ];

    useEffect(() => {
        const timer = setInterval(() => {
            setStep(s => {
                if (s < steps.length - 1) {
                    setLogs(prev => [...prev, steps[s].log]);
                    return s + 1;
                }
                clearInterval(timer);
                setTimeout(onComplete, 1500);
                return s;
            });
        }, 1500);
        return () => clearInterval(timer);
    }, []);

    return (
        <div className="orchestration-page">
            <div className="orchestration-container">
                <header>
                    <h1 className="heading-m">Multi-Agent Orchestration</h1>
                    <p className="text-secondary">KRIA OS Intelligent Coordination Architecture</p>
                </header>

                <div className="agent-timeline">
                    {steps.map((s, i) => (
                        <div key={i} className={`agent-step ${step >= i ? 'active' : ''} ${step === i ? 'current' : ''}`}>
                            <div className="node-icon">{s.icon}</div>
                            <div className="node-label">
                                <span className="node-title">{s.title}</span>
                                {step > i && <span className="node-status">READY</span>}
                            </div>
                            {i < steps.length - 1 && <div className="node-line" />}
                        </div>
                    ))}
                </div>

                <div className="sim-logs glass-card">
                    {logs.map((log, i) => (
                        <motion.div 
                          key={i} 
                          initial={{ opacity: 0, x: -10 }} 
                          animate={{ opacity: 1, x: 0 }} 
                          className="log-entry"
                        >
                            <span className="log-prefix">[SYNK]</span> {log}
                        </motion.div>
                    ))}
                    {step < steps.length && (
                        <div className="log-entry active">
                            <span className="log-prefix pulse">[PROC]</span> {steps[step].log}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
export default function CaretakerMode({ onBack }) {
    const [phase, setPhase] = useState('entry');   // entry | hospital | patient_login | loading | orchestrating | active | report | success
    const [form, setForm] = useState({
        patientName: '', dischargeSummary: '', prescription: '',
        dietaryConditions: '', emergencyContact: ''
    });
    const [patientIdInput, setPatientIdInput] = useState('');
    const [session, setSession] = useState(null);
    const [sessionId, setSessionId] = useState('');
    const [chat, setChat] = useState([]);
    const [input, setInput] = useState('');
    const [currentQ, setCurrentQ] = useState('');
    const [qIndex, setQIndex] = useState(0);
    const [report, setReport] = useState('');
    const [loadingReport, setLoadingReport] = useState(false);
    const [error, setError] = useState('');
    const [realHeartRate, setRealHeartRate] = useState(null);
    const [isHardwareConnected, setIsHardwareConnected] = useState(false);
    const [telemetryMode, setTelemetryMode] = useState('none'); // none | bluetooth | bridge
    const chatEndRef = useRef(null);

    // Polling for Bridge Telemetry
    useEffect(() => {
        let timer;
        if (phase === 'active' && sessionId) {
            timer = setInterval(async () => {
                try {
                    const res = await fetch(`${API}/caretaker/session/${sessionId}`);
                    const data = await res.json();
                    if (data.session?.telemetry?.heart_rate) {
                        setRealHeartRate(data.session.telemetry.heart_rate);
                        if (telemetryMode !== 'bluetooth') setTelemetryMode('bridge');
                    }
                } catch (e) {}
            }, 2000);
        }
        return () => clearInterval(timer);
    }, [phase, sessionId, telemetryMode]);

    const connectHeartRateGadget = async () => {
        try {
            const device = await navigator.bluetooth.requestDevice({
                filters: [{ services: ['heart_rate'] }]
            });
            const server = await device.gatt.connect();
            const service = await server.getPrimaryService('heart_rate');
            const characteristic = await service.getCharacteristic('heart_rate_measurement');
            
            await characteristic.startNotifications();
            setIsHardwareConnected(true);
            
            characteristic.addEventListener('characteristicvaluechanged', (event) => {
                const value = event.target.value;
                const heartRate = value.getUint8(1);
                setRealHeartRate(heartRate);
            });

            device.addEventListener('gattserverdisconnected', () => {
                setIsHardwareConnected(false);
                setRealHeartRate(null);
            });
        } catch (e) {
            console.error(e);
            alert("Bluetooth pairing failed. Ensure your gadget is in pairing mode.");
        }
    };

    useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [chat]);

    const handleHospitalSetup = async () => {
        if (!form.patientName || !form.dischargeSummary) {
            setError('Patient name and discharge summary are required.'); return;
        }
        setPhase('loading'); setError('');
        try {
            const res = await fetch(`${API}/caretaker/setup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    patient_name: form.patientName,
                    discharge_summary: form.dischargeSummary,
                    prescription: form.dischargeSummary,
                    dietary_conditions: form.dischargeSummary,
                    emergency_contact: form.emergencyContact,
                })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.detail || 'Setup failed');

            setSessionId(data.session_id);
            setPhase('success');
        } catch (e) {
            setError(`Error: ${e.message}`); setPhase('hospital');
        }
    };

    const handlePatientLogin = async () => {
        if (!patientIdInput.trim()) { setError('Please enter your Patient ID'); return; }
        setPhase('loading'); setError('');
        try {
            const res = await fetch(`${API}/caretaker/session/${patientIdInput.trim()}`);
            const data = await res.json();
            if (!res.ok) throw new Error(data.detail || 'Invalid Patient ID');

            const sessionData = data.session;
            setSession(sessionData);
            setSessionId(patientIdInput.trim());
            setForm({ patientName: sessionData.patient_name });

            // RECONSTRUCT HISTORY
            const history = sessionData.responses || [];
            const reconstructedChat = [];
            
            history.forEach(entry => {
                reconstructedChat.push({ 
                    role: 'agent', 
                    content: entry.question, 
                    ts: entry.timestamp.split(' ')[1].substring(0, 5), 
                    isQuestion: true 
                });
                reconstructedChat.push({ 
                    role: 'patient', 
                    content: entry.answer, 
                    ts: entry.timestamp.split(' ')[1].substring(0, 5) 
                });
                if (entry.analysis) {
                    reconstructedChat.push({
                        role: 'agent',
                        content: entry.analysis.agent_reply || entry.analysis.summary,
                        severity: entry.analysis.severity,
                        consensus: entry.analysis.consensus,
                        audit_seal: entry.analysis.audit_seal,
                        ts: entry.timestamp.split(' ')[1].substring(0, 5)
                    });
                }
            });

            const qs = sessionData.parsed?.daily_checkin_questions || [];
            const diagnosis = sessionData.parsed?.exact_diagnosis || "Post-Surgery Recovery";
            
            if (reconstructedChat.length === 0) {
                const greeting = `Hello ${sessionData.patient_name}. I'm the KRIA Intelligence interface. I've reviewed your clinical data regarding your ${diagnosis}. I'll now begin your recovery check-in to monitor your progress.`;
                const firstQ = qs[0] || 'How are you feeling at this moment?';
                reconstructedChat.push({ role: 'agent', content: greeting, ts: now() });
                reconstructedChat.push({ role: 'agent', content: firstQ, ts: now(), isQuestion: true });
                setCurrentQ(firstQ);
                setQIndex(0);
            } else {
                // Determine next question
                const answeredMainQs = history.filter(h => !h.is_followup).length;
                const nextIdx = Math.min(answeredMainQs, qs.length - 1);
                setCurrentQ(qs[nextIdx]);
                setQIndex(nextIdx);
            }

            setChat(reconstructedChat);
            setPhase('orchestrating');
        } catch (e) {
            setError(`Error: ${e.message}`); setPhase('patient_login');
        }
    };

    const handleSend = async () => {
        if (!input.trim()) return;
        const answer = input.trim();
        setInput('');
        const qs = session?.parsed?.daily_checkin_questions || [];

        setChat(prev => [...prev, { role: 'patient', content: answer, ts: now() }]);

        try {
            const res = await fetch(`${API}/caretaker/checkin`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ session_id: sessionId, question: currentQ, answer })
            });
            const data = await res.json();
            const analysis = data.analysis || {};
            const sev = analysis.severity || 'stable';

            setChat(prev => [...prev, {
                role: 'agent',
                content: analysis.agent_reply || analysis.summary || 'Recorded. Processing next step...',
                severity: sev,
                action: analysis.action,
                consensus: analysis.consensus,
                audit_seal: analysis.audit_seal,
                ts: now()
            }]);

            const followUp = analysis.follow_up_question;
            const nextIdx = qIndex + 1;

            setTimeout(() => {
                if (analysis.is_emergency) {
                    setChat(prev => [...prev, {
                        role: 'system',
                        content: 'CRITICAL ALERT: Emergency protocol triggered. Hospital services notified.',
                        severity: 'critical',
                        ts: now()
                    }]);
                } else if (followUp) {
                    setChat(prev => [...prev, { role: 'agent', content: followUp, ts: now(), isQuestion: true }]);
                    setCurrentQ(followUp);
                } else if (nextIdx < qs.length) {
                    setChat(prev => [...prev, { role: 'agent', content: qs[nextIdx], ts: now(), isQuestion: true }]);
                    setCurrentQ(qs[nextIdx]);
                    setQIndex(nextIdx);
                } else {
                    setChat(prev => [...prev, {
                        role: 'agent',
                        content: "Assessment complete. Your clinical status is being synced. Please rest well.",
                        ts: now()
                    }]);
                }
            }, 1000);
        } catch (e) {
            setChat(prev => [...prev, { role: 'agent', content: 'Telemetry disrupted. Reconnecting...', ts: now() }]);
        }
    };

    const handleReport = async () => {
        setLoadingReport(true);
        try {
            const res = await fetch(`${API}/caretaker/report`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ session_id: sessionId })
            });
            const data = await res.json();
            setReport(data.report || '');
            setPhase('report');
        } catch (e) {
            alert('Report generation failed.');
        } finally {
            setLoadingReport(false);
        }
    };

    const [triageData, setTriageData] = useState({ symptoms: '', result: null, loading: false });

    const handleTriage = async () => {
        if (!triageData.symptoms) return;
        setTriageData(p => ({ ...p, loading: true, result: null }));
        try {
            const res = await fetch(`${API}/action/triage`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    symptoms: triageData.symptoms,
                    vitals: triageData.vitals || {},
                    history: triageData.history || ""
                })
            });
            const data = await res.json();
            setTriageData(p => ({ ...p, result: typeof data === 'string' ? JSON.parse(data) : data, loading: false }));
        } catch (e) {
            setTriageData(p => ({ ...p, loading: false }));
            alert("Triage engine offline.");
        }
    };

    const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const meds = session?.parsed?.medications || [];
    const alerts = []; 
    chat.forEach(m => { if (m.severity && m.severity !== 'stable') alerts.push(m); });

    /* ── ENTRY SCREEN ── */
    if (phase === 'entry') return (
        <div className="caretaker-entry">
            <div className="container">
                <button onClick={onBack} className="back-nav-btn"><ArrowLeft size={18} /> Exit System</button>
                <div className="entry-grid triage-layout">
                    <motion.div 
                        className="entry-card glass-card hospital"
                        whileHover={{ scale: 1.02, y: -5 }}
                        onClick={() => setPhase('hospital')}
                    >
                        <div className="entry-icon"><Hospital size={40} /></div>
                        <h2 className="heading-m">Hospital Portal</h2>
                        <p>Register new patients and synchronize discharge data.</p>
                        <div className="entry-footer">Admin Access <ArrowRight size={18} /></div>
                    </motion.div>

                    <motion.div 
                        className="entry-card glass-card triage-hub"
                        whileHover={{ scale: 1.02, y: -5 }}
                        onClick={() => setPhase('triage')}
                    >
                        <div className="entry-icon triage"><TriageIcon size={40} /></div>
                        <h2 className="heading-m">AI Triage Hub</h2>
                        <p>AI-powered early diagnosis and risk classification.</p>
                        <div className="entry-footer">Symptom Checker <ArrowRight size={18} /></div>
                    </motion.div>

                    <motion.div 
                        className="entry-card glass-card patient"
                        whileHover={{ scale: 1.02, y: -5 }}
                        onClick={() => setPhase('patient_login')}
                    >
                        <div className="entry-icon"><User size={40} /></div>
                        <h2 className="heading-m">Patient Portal</h2>
                        <p>Enter your ID to resume recovery monitoring.</p>
                        <div className="entry-footer">Patient Access <ArrowRight size={18} /></div>
                    </motion.div>
                </div>
            </div>
            <style>{`
                .caretaker-entry { 
                    padding-top: 100px; 
                    min-height: 100vh; 
                    background: radial-gradient(circle at 0% 0%, rgba(88, 86, 214, 0.05) 0%, transparent 50%),
                                radial-gradient(circle at 100% 100%, rgba(0, 122, 255, 0.05) 0%, transparent 50%);
                }
                .entry-grid { 
                    display: grid; 
                    grid-template-columns: 1fr 1fr 1fr; 
                    gap: 2rem; 
                    max-width: 1000px; 
                    margin: 4rem auto 0; 
                    padding: 0 2rem;
                }
                .entry-card { 
                    padding: 4.5rem 3rem; 
                    cursor: pointer; 
                    text-align: center; 
                    display: flex; 
                    flex-direction: column; 
                    align-items: center; 
                    gap: 1.5rem; 
                    transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
                    border: 1px solid var(--border-color);
                }
                .entry-card:hover {
                    box-shadow: 0 30px 60px rgba(88, 86, 214, 0.1);
                    border-color: var(--accent-color);
                }
                .entry-card.triage-hub { background: linear-gradient(135deg, white, rgba(52, 199, 89, 0.05)); }
                .entry-icon.triage { background: #34C759; box-shadow: 0 15px 30px rgba(52, 199, 89, 0.2); }
                .entry-icon { 
                    width: 90px; 
                    height: 90px; 
                    background: var(--accent-gradient); 
                    border-radius: 28px; 
                    display: flex; 
                    align-items: center; 
                    justify-content: center; 
                    color: white; 
                    box-shadow: 0 15px 30px rgba(88, 86, 214, 0.2);
                    margin-bottom: 0.5rem;
                }
                .entry-footer { 
                    margin-top: 2rem; 
                    color: var(--accent-color); 
                    font-weight: 800; 
                    display: flex; 
                    align-items: center; 
                    gap: 8px; 
                    font-size: 0.95rem;
                }
            `}</style>
        </div>
    );

    /* ── HOSPITAL SETUP SCREEN ── */
    if (phase === 'hospital' || phase === 'loading' && sessionId === '') return (
        <div className="caretaker-setup">
            <div className="container">
                <button onClick={() => setPhase('entry')} className="back-nav-btn">
                    <ArrowLeft size={18} /> Back to Entry
                </button>
                
                <div className="setup-grid">
                    <div className="registrar-section">
                        <div className="setup-hero">
                            <div className="hero-badge">HOSPITAL ADMIN</div>
                            <h1 className="heading-l">Patient <span className="text-gradient">Registrar</span></h1>
                            <p className="hero-desc">
                                Automate discharge protocols. Upload clinical data to generate autonomous caretaker instances.
                            </p>
                        </div>

                        <div className="setup-card glass-card">
                            {error && <div className="error-alert"><AlertTriangle size={18} /> {error}</div>}

                            <div className="form-row">
                                <div className="form-input">
                                    <label>Patient Name</label>
                                    <input placeholder="Legal name" value={form.patientName}
                                        onChange={e => setForm(p => ({ ...p, patientName: e.target.value }))} />
                                </div>
                                <div className="form-input">
                                    <label>Emergency Protocol #</label>
                                    <input placeholder="Contact number" value={form.emergencyContact}
                                        onChange={e => setForm(p => ({ ...p, emergencyContact: e.target.value }))} />
                                </div>
                            </div>

                            <div className="form-input">
                                <label>Clinical Discharge Summary / Prescription</label>
                                <UploadField
                                    hint="Upload PDF / Image for AI Digitization"
                                    placeholder="Raw clinical data content..."
                                    rows={8}
                                    value={form.dischargeSummary}
                                    onChange={val => setForm(p => ({ ...p, dischargeSummary: val }))}
                                    onData={data => setForm(p => ({
                                        ...p,
                                        patientName: data.patient_name || p.patientName,
                                        dischargeSummary: data.discharge_summary || data.raw_text
                                    }))}
                                    onError={setError}
                                />
                            </div>

                            <button
                                onClick={handleHospitalSetup}
                                disabled={phase === 'loading' || !form.patientName || !form.dischargeSummary}
                                className="launch-btn"
                            >
                                {phase === 'loading' ? <div className="button-loader" /> : 'Generate Patient ID'}
                            </button>
                        </div>
                    </div>

                    <div className="resource-monitor">
                        <div className="monitor-card glass-card">
                            <h3 className="section-title"><BarChart3 size={16} /> Predictive Resource Analysis</h3>
                            
                            <div className="main-viz-container">
                                <div className="viz-header">
                                    <div className="viz-titles">
                                        <span className="viz-main-label">Temporal Surge Prediction</span>
                                        <span className="viz-sub-label">Aggregated Outpatient Velocity (24h)</span>
                                    </div>
                                    <div className="viz-metric">
                                        <span className="metric-peak">Peak: 92%</span>
                                    </div>
                                </div>
                                <div className="detailed-graph shadow-inner">
                                    <ResponsiveContainer width="100%" height={220}>
                                        <AreaChart data={RISK_DATA}>
                                            <defs>
                                                <linearGradient id="colorSurge" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="var(--accent-color)" stopOpacity={0.3}/>
                                                    <stop offset="95%" stopColor="var(--accent-color)" stopOpacity={0}/>
                                                </linearGradient>
                                                <linearGradient id="colorICU" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#FF453A" stopOpacity={0.3}/>
                                                    <stop offset="95%" stopColor="#FF453A" stopOpacity={0}/>
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                                            <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#8E8E93'}} />
                                            <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#8E8E93'}} orientation="right" />
                                            <Tooltip 
                                                contentStyle={{background: 'white', borderRadius: '12px', border: 'none', boxShadow: '0 10px 20px rgba(0,0,0,0.1)'}}
                                                itemStyle={{fontSize: '11px', fontWeight: '700'}}
                                            />
                                            <Area type="monotone" dataKey="surge" name="Surge Probability" stroke="var(--accent-color)" strokeWidth={3} fillOpacity={1} fill="url(#colorSurge)" />
                                            <Area type="monotone" dataKey="icu" name="ICU Demand" stroke="#FF453A" strokeWidth={3} fillOpacity={1} fill="url(#colorICU)" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            <div className="math-breakdown glass-card">
                                <div className="math-header">
                                    <h4 className="math-title"><Info size={14} /> Weighted Risk Analysis</h4>
                                    <span className="math-formula">∑(ωᵢ · χᵢ) → P(E)</span>
                                </div>
                                <div className="factor-grid">
                                    {PROBABILITY_FACTORS.map((f, i) => (
                                        <div key={i} className="factor-row">
                                            <div className="factor-info">
                                                <span className="factor-name">{f.name}</span>
                                                <span className="factor-val">{f.value}%</span>
                                            </div>
                                            <div className="factor-bar-bg">
                                                <motion.div 
                                                    className="factor-bar-fill"
                                                    style={{ background: f.color }}
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${f.value}%` }}
                                                    transition={{ duration: 1, delay: i * 0.1 }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <p className="math-conclusion">
                                    Calculated <strong>WHS: 67.4</strong>. High-variance in respiratory metrics suggests an allotment priority of <strong>Scale-4</strong>.
                                </p>
                            </div>

                            <div className="capacity-grid">
                                <div className="stat-pill">
                                    <span className="s-label">Total Beds</span>
                                    <span className="s-val">128</span>
                                </div>
                                <div className="stat-pill highlight">
                                    <span className="s-label">Booking Req.</span>
                                    <span className="s-val">12</span>
                                </div>
                                <div className="stat-pill emergency">
                                    <span className="s-label">Reserved (ER)</span>
                                    <span className="s-val">15</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );

    /* ── TRIAGE PORTAL ── */
    if (phase === 'triage') return (
        <div className="triage-portal">
            <div className="container">
                <button onClick={() => setPhase('entry')} className="back-nav-btn"><ArrowLeft size={18} /> Back to Entry</button>
                
                <div className="triage-main glass-card">
                    <header className="triage-hero">
                        <div className="triage-badge">AI DIAGNOSTIC CORE</div>
                        <h1 className="heading-m">Symptom <span className="text-gradient">Triage Hub</span></h1>
                        <p>Provide detailed symptoms and vitals for a predictive risk assessment.</p>
                    </header>

                    <div className="triage-input-section">
                        <div className="triage-vitals-row">
                            <div className="vital-input">
                                <label>Heart Rate (BPM)</label>
                                <input type="number" placeholder="e.g., 72" 
                                    onChange={(e) => setTriageData(p => ({ ...p, vitals: { ...p.vitals, hr: e.target.value } }))} />
                            </div>
                            <div className="vital-input">
                                <label>Oxygen (%)</label>
                                <input type="number" placeholder="e.g., 98" 
                                    onChange={(e) => setTriageData(p => ({ ...p, vitals: { ...p.vitals, o2: e.target.value } }))} />
                            </div>
                            <div className="vital-input">
                                <label>Temp (°C)</label>
                                <input type="number" step="0.1" placeholder="e.g., 36.6" 
                                    onChange={(e) => setTriageData(p => ({ ...p, vitals: { ...p.vitals, temp: e.target.value } }))} />
                            </div>
                        </div>

                        <label className="input-label-small">Symptoms</label>
                        <textarea 
                            placeholder="Describe what you are feeling... (e.g., Sharp pain in lower abdomen, difficulty breathing for 10 minutes)"
                            value={triageData.symptoms}
                            onChange={(e) => setTriageData(p => ({ ...p, symptoms: e.target.value }))}
                            rows={4}
                        />

                        <label className="input-label-small">Medical History (Optional)</label>
                        <textarea 
                            placeholder="Chronic conditions, allergies, or past surgeries..."
                            onChange={(e) => setTriageData(p => ({ ...p, history: e.target.value }))}
                            rows={3}
                        />

                        <button 
                            className="launch-btn" 
                            onClick={handleTriage}
                            disabled={triageData.loading || !triageData.symptoms}
                        >
                            {triageData.loading ? 'Analyzing Clinical Vectors...' : 'Run Diagnostic Check'}
                        </button>
                    </div>

                    <AnimatePresence>
                        {triageData.result && (
                            <motion.div 
                                className="triage-result-card"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                            >
                                <div className={`triage-status-banner ${triageData.result.classification}`}>
                                    <ShieldCheck size={24} />
                                    <span>Classification: {triageData.result.classification}</span>
                                </div>
                                
                                <div className="result-details">
                                    <div className="result-item">
                                        <label>Risk Score</label>
                                        <div className="risk-meter-bg">
                                            <motion.div 
                                                className="risk-meter-fill"
                                                initial={{ width: 0 }}
                                                animate={{ width: `${(triageData.result.risk_score || 0) * 100}%` }}
                                                style={{ background: triageData.result.classification === 'EMERGENCY' ? '#FF453A' : '#FF9500' }}
                                            />
                                        </div>
                                    </div>
                                    <div className="result-item">
                                        <label>Clinical Justification</label>
                                        <p>{triageData.result.justification}</p>
                                    </div>
                                    <div className="result-item highlight">
                                        <label>Recommended Action</label>
                                        <p>{triageData.result.recommended_action}</p>
                                    </div>
                                    {triageData.result.safety_labels && triageData.result.safety_labels.length > 0 && (
                                        <div className="result-item">
                                            <label>Safety Labels</label>
                                            <div className="label-tags">
                                                {triageData.result.safety_labels.map((lbl, idx) => (
                                                    <span key={idx} className="safety-tag">{lbl}</span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
            <style>{`
                .triage-portal { padding-top: 80px; min-height: 100vh; }
                .triage-main { max-width: 800px; margin: 2rem auto; padding: 4rem; background: white; border: 1px solid var(--border-color); }
                .triage-hero { text-align: center; margin-bottom: 3rem; }
                .triage-badge { background: rgba(52, 199, 89, 0.1); color: #34C759; display: inline-block; padding: 4px 12px; border-radius: 99px; font-size: 0.7rem; font-weight: 800; margin-bottom: 1rem; }
                .triage-input-section textarea { width: 100%; background: #F5F5F7; border: 1px solid rgba(0,0,0,0.05); border-radius: 20px; padding: 2rem; font-size: 1.1rem; color: var(--text-primary); margin-bottom: 1.5rem; resize: none; font-weight: 500; outline: none; transition: border-color 0.3s; }
                .triage-input-section textarea:focus { border-color: var(--accent-color); }
                .triage-vitals-row { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1rem; margin-bottom: 2rem; }
                .vital-input label { display: block; font-size: 0.7rem; font-weight: 800; color: var(--text-tertiary); text-transform: uppercase; margin-bottom: 0.5rem; }
                .vital-input input { width: 100%; height: 48px; background: #F5F5F7; border: 1px solid rgba(0,0,0,0.05); border-radius: 12px; padding: 0 16px; font-weight: 700; color: var(--text-primary); }
                .input-label-small { display: block; font-size: 0.75rem; font-weight: 800; color: var(--text-secondary); margin-bottom: 0.75rem; text-transform: uppercase; }
                .triage-result-card { margin-top: 3rem; border-radius: 24px; overflow: hidden; border: 1px solid var(--border-color); box-shadow: 0 20px 40px rgba(0,0,0,0.05); }
                .triage-status-banner { padding: 1.5rem; display: flex; align-items: center; gap: 12px; font-weight: 800; text-transform: uppercase; color: white; }
                .triage-status-banner.EMERGENCY { background: #FF453A; }
                .triage-status-banner.URGENT { background: #FF9500; }
                .triage-status-banner.ROUTINE { background: #34C759; }
                .result-details { padding: 2.5rem; background: #F5F5F7; display: flex; flex-direction: column; gap: 2rem; }
                .result-item label { display: block; font-size: 0.7rem; font-weight: 800; color: var(--text-tertiary); text-transform: uppercase; margin-bottom: 0.5rem; }
                .result-item p { font-size: 1rem; color: var(--text-primary); font-weight: 600; line-height: 1.5; }
                .risk-meter-bg { height: 8px; background: rgba(0,0,0,0.05); border-radius: 4px; overflow: hidden; margin-top: 0.5rem; }
                .risk-meter-fill { height: 100%; border-radius: 4px; }
                .label-tags { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
                .safety-tag { background: #FF453A; color: white; padding: 4px 12px; border-radius: 6px; font-size: 0.75rem; font-weight: 800; }
            `}</style>
        </div>
            <style>{`
                .caretaker-setup { min-height: 100vh; padding-top: 80px; }
                .setup-grid {
                    display: grid;
                    grid-template-columns: 1.4fr 1fr;
                    gap: 3rem;
                    align-items: start;
                    max-width: 1400px;
                    margin: 2rem auto;
                    padding: 0 2rem;
                }
                .hero-badge { background: white; border: 1px solid var(--accent-color); display: inline-block; padding: 4px 12px; border-radius: 99px; font-size: 0.75rem; font-weight: 800; color: var(--accent-color); margin-bottom: 1.5rem; }
                .hero-desc { font-size: 1.2rem; color: var(--text-secondary); margin-top: 1.5rem; line-height: 1.6; margin-bottom: 2rem; }
                .setup-card { padding: 3rem; background: white; border: 1px solid var(--border-color); }
                
                /* Resource Monitor styles */
                .monitor-card { padding: 2.5rem; background: white; position: sticky; top: 100px; }
                
                .main-viz-container { margin-top: 1.5rem; margin-bottom: 2rem; }
                .viz-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.5rem; }
                .viz-titles { display: flex; flex-direction: column; }
                .viz-main-label { font-size: 0.9rem; font-weight: 800; color: var(--text-primary); }
                .viz-sub-label { font-size: 0.7rem; color: var(--text-tertiary); font-weight: 600; }
                .metric-peak { background: rgba(52, 199, 89, 0.1); color: #34C759; padding: 4px 10px; border-radius: 8px; font-size: 0.75rem; font-weight: 800; }
                
                .detailed-graph { height: 240px; background: rgba(0,0,0,0.01); border-radius: 20px; padding: 20px 10px 10px 0; border: 1px solid rgba(0,0,0,0.03); }
                
                .math-breakdown { padding: 1.5rem; background: #F5F5F7; border: 1px solid rgba(0,0,0,0.02); margin-bottom: 2rem; }
                .math-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
                .math-title { font-size: 0.8rem; font-weight: 800; display: flex; align-items: center; gap: 6px; }
                .math-formula { font-family: 'JetBrains Mono', monospace; font-size: 0.75rem; color: var(--accent-color); font-weight: 700; }
                
                .factor-grid { display: flex; flex-direction: column; gap: 1rem; margin-bottom: 1.5rem; }
                .factor-row { display: flex; flex-direction: column; gap: 6px; }
                .factor-info { display: flex; justify-content: space-between; font-size: 0.7rem; font-weight: 700; color: var(--text-secondary); text-transform: uppercase; }
                .factor-bar-bg { height: 4px; background: rgba(0,0,0,0.05); border-radius: 2px; overflow: hidden; }
                .factor-bar-fill { height: 100%; border-radius: 2px; }
                .math-conclusion { font-size: 0.75rem; line-height: 1.5; color: var(--text-secondary); border-top: 1px dashed rgba(0,0,0,0.1); pt: 1rem; }
                
                .capacity-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 0.75rem; margin-bottom: 2rem; }
                .stat-pill { padding: 1rem; background: white; border: 1px solid rgba(0,0,0,0.05); border-radius: 14px; display: flex; flex-direction: column; gap: 4px; }
                .s-label { font-size: 0.6rem; font-weight: 800; color: var(--text-tertiary); text-transform: uppercase; }
                .s-val { font-size: 1.1rem; font-weight: 900; color: var(--text-primary); }
                .stat-pill.highlight { border-color: var(--accent-color); background: rgba(88, 86, 214, 0.03); }
                .stat-pill.emergency { border-color: #FF453A; background: rgba(255, 69, 58, 0.03); }
                .stat-pill.emergency .s-val { color: #FF453A; }
                
                .allotment-plan { display: flex; flex-direction: column; gap: 0.75rem; }
                .plan-title { font-size: 0.75rem; font-weight: 800; color: var(--text-primary); margin-bottom: 0.25rem; }
                .plan-item { display: flex; align-items: center; gap: 10px; font-size: 0.8rem; color: var(--text-secondary); padding: 10px; border-radius: 10px; background: rgba(0,0,0,0.02); }
                .plan-item.active { background: white; border: 1px solid var(--accent-color); color: var(--text-primary); font-weight: 600; }
                .plan-node { width: 6px; height: 6px; border-radius: 50%; background: #D1D1D6; }
                .plan-item.active .plan-node { background: var(--accent-color); animation: pulse 1.5s infinite; }

                .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem; }
                .form-input label { display: block; font-size: 0.8rem; font-weight: 700; color: var(--text-tertiary); margin-bottom: 0.75rem; text-transform: uppercase; }
                .form-input input { width: 100%; height: 48px; background: #F5F5F7; border: 1px solid rgba(0,0,0,0.05); border-radius: 12px; padding: 0 16px; color: var(--text-primary); font-weight: 600; }
                .launch-btn { width: 100%; background: var(--accent-gradient); color: white; border: none; padding: 18px; border-radius: 16px; font-weight: 700; font-size: 1.1rem; margin-top: 1rem; cursor: pointer; box-shadow: 0 10px 25px rgba(88, 86, 214, 0.2); }
                .upload-textarea { width: 100%; background: #F5F5F7; border: 1px solid rgba(0,0,0,0.05); border-radius: 12px; padding: 16px; color: var(--text-secondary); font-size: 0.9rem; resize: none; }
                .drop-zone { border: 2px dashed rgba(88, 86, 214, 0.2); border-radius: 16px; padding: 24px; text-align: center; background: rgba(88, 86, 214, 0.02); cursor: pointer; margin-bottom: 1rem; }
                .error-alert { background: rgba(255, 69, 58, 0.1); color: #FF453A; padding: 12px 16px; border-radius: 12px; margin-bottom: 2rem; font-weight: 600; display: flex; gap: 10px; align-items: center; }
            `}</style>
        </div>
    );

    /* ── SUCCESS / ID DISPLAY SCREEN ── */
    if (phase === 'success') return (
        <div className="success-page">
            <div className="container">
                <motion.div 
                    className="success-card glass-card"
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                >
                    <div className="success-icon"><ClipboardCheck size={48} /></div>
                    <h1 className="heading-m">Patient Synchronized</h1>
                    <p>Provide the following Clinical ID to the patient for recovery access.</p>
                    
                    <div className="id-box">
                        <span className="id-label">PATIENT ID</span>
                        <div className="id-value">{sessionId}</div>
                    </div>

                    <button className="launch-btn" onClick={() => setPhase('entry')}>Return to Portal</button>
                </motion.div>
            </div>
            <style>{`
                .success-page { height: 100vh; display: flex; align-items: center; justify-content: center; }
                .success-card { max-width: 500px; padding: 4rem; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 1.5rem; background: white; }
                .success-icon { width: 100px; height: 100px; background: rgba(52, 199, 89, 0.1); color: #34C759; border-radius: 30px; display: flex; align-items: center; justify-content: center; margin-bottom: 1rem; }
                .id-box { background: #F5F5F7; border: 1px solid var(--border-color); padding: 2rem; border-radius: 20px; width: 100%; margin: 2rem 0; }
                .id-label { font-size: 0.7rem; font-weight: 800; color: var(--text-tertiary); display: block; margin-bottom: 10px; }
                .id-value { font-size: 1.8rem; font-weight: 900; color: var(--text-primary); font-family: 'JetBrains Mono', monospace; }
            `}</style>
        </div>
    );

    /* ── PATIENT LOGIN SCREEN ── */
    if (phase === 'patient_login' || phase === 'loading' && sessionId !== '') return (
        <div className="patient-login">
            <div className="container">
                <button onClick={() => setPhase('entry')} className="back-nav-btn"><ArrowLeft size={18} /> Back</button>
                
                <motion.div 
                    className="login-card glass-card"
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                >
                    <div className="login-icon"><Zap size={32} /></div>
                    <h1 className="heading-m">Recovery Portal</h1>
                    <p>Enter your Clinical ID provided by the hospital.</p>

                    {error && <div className="error-alert"><AlertTriangle size={18} /> {error}</div>}

                    <div className="id-input-wrapper">
                        <input 
                            placeholder="Enter Patient ID (e.g. CT2026...)" 
                            value={patientIdInput}
                            onChange={(e) => setPatientIdInput(e.target.value)}
                        />
                    </div>

                    <button 
                        className="launch-btn" 
                        onClick={handlePatientLogin}
                        disabled={phase === 'loading'}
                    >
                        {phase === 'loading' ? 'Verifying...' : 'Begin Monitoring'}
                    </button>
                </motion.div>
            </div>
            <style>{`
                .patient-login { height: 100vh; display: flex; align-items: center; justify-content: center; }
                .login-card { max-width: 450px; padding: 3.5rem; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 1.5rem; background: white; }
                .login-icon { width: 64px; height: 64px; background: var(--accent-gradient); color: white; border-radius: 18px; display: flex; align-items: center; justify-content: center; box-shadow: 0 10px 20px rgba(88, 86, 214, 0.2); }
                .id-input-wrapper { width: 100%; margin: 1rem 0; }
                .id-input-wrapper input { width: 100%; height: 60px; background: #F5F5F7; border: 1px solid rgba(0,0,0,0.05); border-radius: 16px; padding: 0 20px; font-size: 1.2rem; font-weight: 700; text-align: center; color: var(--text-primary); font-family: 'JetBrains Mono', monospace; }
                .id-input-wrapper input:focus { outline: 2px solid var(--accent-color); background: white; }
            `}</style>
        </div>
    );

    /* ── ORCHESTRATION SIMULATION SCREEN ── */
    if (phase === 'orchestrating') return <OrchestrationSimulation onComplete={() => setPhase('active')} department={session?.department || 'Internal Medicine'} />;

    /* ── REPORT SCREEN ── */
    if (phase === 'report') return (
        <div className="report-page">
            <div className="container">
                <header className="report-header">
                    <button onClick={() => setPhase('active')} className="glass-button"><ArrowLeft size={16} /> Back</button>
                    <button onClick={() => {
                        const blob = new Blob([report], { type: 'text/markdown' });
                        const a = document.createElement('a');
                        a.href = URL.createObjectURL(blob);
                        a.download = `Clinical_Report.md`;
                        a.click();
                    }} className="glass-button primary"><Download size={16} /> Export clinical.md</button>
                </header>
                <div className="report-viewer glass-card">
                    {report}
                </div>
            </div>
            <style>{`
                .report-page { padding-top: 100px; min-height: 100vh; }
                .report-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
                .report-viewer { padding: 4rem; white-space: pre-wrap; font-family: 'JetBrains Mono', monospace; font-size: 0.9rem; color: var(--text-secondary); line-height: 1.8; }
                .glass-button.primary { background: var(--text-primary); color: var(--bg-color); }
            `}</style>
        </div>
    );

    /* ── ACTIVE DASHBOARD ── */
    return (
        <div className="caretaker-dashboard">
            <nav className="dash-nav">
                <div className="dash-nav-left">
                    <button onClick={() => setPhase('entry')} className="dash-icon-btn"><ArrowLeft size={20} /></button>
                    <div className="patient-brand">
                        <span className="patient-name">{form.patientName}</span>
                        <span className="patient-status"><div className="dot" /> Monitoring ID: {sessionId}</span>
                    </div>
                </div>
                <div className="dash-nav-right">
                    <button onClick={handleReport} disabled={loadingReport} className="dash-report-btn">
                        {loadingReport ? 'Generating...' : 'Clinical Report'}
                    </button>
                </div>
            </nav>

            <main className="dash-main">
                <aside className="dash-sidebar">
                    <section className="side-section">
                        <h3 className="section-title"><Stethoscope size={16} /> Diagnosis</h3>
                        <div className="diagnosis-card glass-card">
                            <div className="diag-name">{session?.parsed?.exact_diagnosis || "General Recovery"}</div>
                            <p className="diag-summary">{session?.parsed?.diagnosis_summary || "Recovering from clinical procedure."}</p>
                        </div>
                    </section>

                    <section className="side-section">
                        <h3 className="section-title"><Clock size={16} /> Medication</h3>
                        <div className="med-list">
                            {meds.length > 0 ? meds.map((m, i) => <MedPill med={m} index={i} key={i} />) : <div className="empty-state">No telemetry</div>}
                        </div>
                    </section>
                    
                    <section className="side-section">
                        <h3 className="section-title"><ShieldAlert size={16} /> Dietary / Restrict</h3>
                        <div className="restrict-list">
                            {session?.parsed?.dietary_restrictions?.map((r, i) => (
                                <div key={i} className="restrict-item glass-card">{r}</div>
                            ))}
                        </div>
                    </section>

                    <RecoveryTracker chat={chat} totalSteps={session?.parsed?.daily_checkin_questions?.length || 5} />
                </aside>

                <section className="chat-interface">
                    <div className="chat-window">
                        {chat.map((msg, i) => (
                            <motion.div 
                                key={i} 
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={`chat-bubble-row ${msg.role}`}
                            >
                                <div className={`chat-bubble ${msg.severity}`}>
                                    {msg.content}
                                    {msg.consensus && <ConsensusBoard consensus={msg.consensus} />}
                                    {msg.audit_seal && <AuditSeal seal={msg.audit_seal} />}
                                    {msg.severity && msg.severity !== 'stable' && (
                                        <div className="bubble-alert">
                                            <AlertTriangle size={14} /> Protocol Change Required
                                        </div>
                                    )}
                                </div>
                                <div className="bubble-meta">
                                    <span className="ts">{msg.ts}</span>
                                    {msg.severity && <SeverityBadge level={msg.severity} />}
                                </div>
                            </motion.div>
                        ))}
                        <div ref={chatEndRef} />
                    </div>

                    <div className="chat-input-area">
                        <div className="input-field-wrapper glass-card">
                            <input
                                placeholder="Report clinical status..."
                                value={input}
                                onChange={e => setInput(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && handleSend()}
                            />
                            <button onClick={handleSend} className="send-btn">
                                <Send size={18} />
                            </button>
                        </div>
                    </div>
                </section>

                <aside className="dash-sidebar right">
                    <section className="side-section">
                        <div className="section-header-flex">
                            <h3 className="section-title"><Activity size={16} /> Clinical Telemetry</h3>
                            <button 
                                className={`hardware-pair-btn ${isHardwareConnected ? 'connected' : ''}`}
                                onClick={connectHeartRateGadget}
                            >
                                <Bluetooth size={12} /> {isHardwareConnected ? 'Linked' : 'Pair Gadget'}
                            </button>
                        </div>
                        <div className="telemetry-grid">
                            <div className={`telemetry-card glass-card ${telemetryMode !== 'none' || isHardwareConnected ? 'live' : ''}`}>
                                <span className="label">Heart Rate {telemetryMode === 'bridge' && <small>(Phone Bridge)</small>}</span>
                                <span className="value">
                                    {realHeartRate || (isHardwareConnected ? '...' : '72')} 
                                    <small>BPM</small>
                                    {(isHardwareConnected || telemetryMode !== 'none') && <div className="live-dot" />}
                                </span>
                            </div>
                            <div className="telemetry-card glass-card">
                                <span className="label">Oxygen</span>
                                <span className="value">98 <small>%</small></span>
                            </div>
                        </div>
                    </section>

                    <section className="side-section">
                        <h3 className="section-title"><Activity size={16} /> Sentinel Integrity Console</h3>
                        <div className="integrity-log glass-card">
                            <div className="log-header">
                                <Database size={12} /> Live Audit Trail
                            </div>
                            <div className="log-entries">
                                {chat.filter(m => m.audit_seal).map((m, i) => (
                                    <div key={i} className="log-entry">
                                        <div className="entry-ts">{m.ts}</div>
                                        <div className="entry-hash">{m.audit_seal.substring(0, 32)}...</div>
                                    </div>
                                ))}
                                {chat.filter(m => m.audit_seal).length === 0 && <div className="empty-log">Awaiting secure session...</div>}
                            </div>
                        </div>
                    </section>
                    
                    <section className="side-section">
                        <h3 className="section-title"><AlertTriangle size={16} /> Active Alerts</h3>
                        <div className="alert-history">
                            {alerts.length === 0 ? (
                                <div className="status-ok-card glass-card">
                                    <CheckCircle2 size={32} color="#34C759" />
                                    <span>System Stable</span>
                                </div>
                            ) : (
                                alerts.map((a, i) => (
                                    <div key={i} className={`clinical-alert ${a.severity}`}>
                                        <span className="alert-time">{a.ts}</span>
                                        <p>{a.content}</p>
                                    </div>
                                ))
                            )}
                        </div>
                    </section>
                </aside>
            </main>

            <style>{`
                .caretaker-dashboard { height: 100vh; display: flex; flex-direction: column; background: var(--bg-color); color: var(--text-primary); }
                .dash-nav { height: 72px; display: flex; justify-content: space-between; align-items: center; padding: 0 2rem; border-bottom: 1px solid rgba(0,0,0,0.05); background: rgba(255,255,255,0.8); backdrop-filter: blur(20px); z-index: 100; }
                .dash-nav-left { display: flex; align-items: center; gap: 2rem; }
                .dash-icon-btn { background: transparent; border: none; color: var(--text-primary); cursor: pointer; }
                .patient-brand { display: flex; flex-direction: column; }
                .patient-name { font-weight: 800; font-size: 1.1rem; }
                .patient-status { font-size: 0.75rem; color: #34C759; display: flex; align-items: center; gap: 6px; font-weight: 700; }
                .dot { width: 6px; height: 6px; background: #34C759; border-radius: 50%; animation: pulse 2s infinite; }
                .dash-report-btn { background: var(--text-primary); color: var(--bg-color); border: none; padding: 10px 20px; border-radius: 12px; font-weight: 700; font-size: 0.85rem; cursor: pointer; }
                .dash-main { flex: 1; display: grid; grid-template-columns: 320px 1fr 300px; overflow: hidden; }
                .dash-sidebar { padding: 2rem; border-right: 1px solid rgba(0,0,0,0.05); background: linear-gradient(180deg, rgba(255,255,255,0.6), rgba(88, 86, 214, 0.05)); overflow-y: auto; }
                .dash-sidebar.right { border-right: none; border-left: 1px solid rgba(0,0,0,0.05); }
                .section-title { font-size: 0.7rem; font-weight: 800; color: var(--text-tertiary); text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 0px; display: flex; align-items: center; gap: 8px; }
                .section-header-flex { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
                .hardware-pair-btn { background: rgba(0,0,0,0.03); border: 1px solid rgba(0,0,0,0.05); color: var(--text-secondary); padding: 4px 10px; border-radius: 8px; font-size: 0.65rem; font-weight: 800; cursor: pointer; display: flex; align-items: center; gap: 6px; transition: all 0.3s; }
                .hardware-pair-btn:hover { background: rgba(88, 86, 214, 0.05); border-color: rgba(88, 86, 214, 0.2); color: var(--accent-color); }
                .hardware-pair-btn.connected { background: #34C759; color: white; border: none; }
                .telemetry-card.live { border-color: #34C759; background: rgba(52, 199, 89, 0.03); }
                .live-dot { width: 8px; height: 8px; background: #34C759; border-radius: 50%; margin-left: 10px; display: inline-block; animation: beacon 1.2s infinite; }
                @keyframes beacon { 0% { opacity: 1; transform: scale(1); } 50% { opacity: 0.5; transform: scale(1.5); } 100% { opacity: 1; transform: scale(1); } }
                .med-pill { padding: 16px; border-radius: 16px; transition: border-color 0.2s; }
                .med-header { display: flex; justify-content: space-between; font-weight: 700; margin-bottom: 6px; }
                .med-name { color: var(--accent-color); }
                .med-details { font-size: 0.75rem; color: var(--text-secondary); display: flex; align-items: center; gap: 4px; }
                .med-food-tag { font-size: 0.7rem; background: rgba(0,0,0,0.05); display: inline-block; padding: 2px 8px; border-radius: 4px; margin-top: 8px; color: var(--text-secondary); }
                .recovery-tracker { margin-top: 2rem; padding: 1.5rem; }
                .tracker-header { display: flex; justify-content: space-between; margin-bottom: 1rem; }
                .tracker-title { font-size: 0.8rem; font-weight: 700; display: flex; align-items: center; gap: 6px; }
                .tracker-status { font-size: 0.65rem; font-weight: 800; padding: 2px 8px; border-radius: 4px; }
                .tracker-status.stable { color: #34C759; background: rgba(52, 199, 89, 0.1); }
                .progress-container { height: 6px; background: rgba(0,0,0,0.05); border-radius: 3px; overflow: hidden; margin-bottom: 8px; }
                .progress-bar { height: 100%; background: linear-gradient(to right, #5856D6, #007AFF); }
                .percentage { font-weight: 800; font-size: 0.9rem; }
                .chat-interface { display: flex; flex-direction: column; background: radial-gradient(circle at center, rgba(88, 86, 214, 0.03) 0%, transparent 70%); }
                .chat-window { flex: 1; overflow-y: auto; padding: 2rem; display: flex; flex-direction: column; gap: 1.5rem; }
                .chat-bubble-row { display: flex; flex-direction: column; max-width: 80%; }
                .chat-bubble-row.agent { align-self: flex-start; }
                .chat-bubble-row.patient { align-self: flex-end; align-items: flex-end; }
                .chat-bubble { padding: 1.25rem; border-radius: 20px; font-weight: 600; line-height: 1.6; background: white; border: 1px solid rgba(0,0,0,0.05); box-shadow: 0 4px 15px rgba(0,0,0,0.03); color: var(--text-primary); }
                .patient .chat-bubble { background: var(--accent-gradient); color: white; border: none; border-bottom-right-radius: 4px; }
                .bubble-meta { margin-top: 6px; display: flex; align-items: center; gap: 10px; }
                .ts { font-size: 0.7rem; color: var(--text-tertiary); }
                .severity-badge { font-size: 0.65rem; font-weight: 800; padding: 2px 8px; border-radius: 6px; text-transform: uppercase; }

                /* --- Project Sentinel: Consensus UI --- */
                .consensus-board { display: flex; gap: 8px; margin-top: 12px; padding-top: 10px; border-top: 1px dashed rgba(0,0,0,0.05); }
                .consensus-node { display: flex; flex-direction: column; padding: 6px 10px; border-radius: 8px; background: rgba(0,0,0,0.03); border: 1px solid rgba(0,0,0,0.03); }
                .node-agent { font-size: 0.55rem; font-weight: 800; color: var(--text-tertiary); text-transform: uppercase; }
                .node-status { font-size: 0.65rem; font-weight: 900; }
                .consensus-node.approved .node-status { color: #34C759; }
                .consensus-node.concern .node-status { color: #FF9F0A; }
                .consensus-node.elevated .node-status { color: #FF3B30; }

                /* --- Audit Seal --- */
                .audit-seal-box { margin-top: 10px; display: flex; align-items: center; gap: 6px; color: #5856D6; opacity: 0.7; }
                .seal-text { font-size: 0.55rem; font-weight: 800; font-family: 'JetBrains Mono', monospace; }

                /* --- Integrity Console --- */
                .integrity-log { padding: 1.25rem; background: #000 !important; color: #00FF00; font-family: 'JetBrains Mono', monospace; border-radius: 12px; }
                .log-header { font-size: 0.65rem; font-weight: 800; margin-bottom: 1rem; color: #FFF; display: flex; align-items: center; gap: 8px; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 8px; }
                .log-entries { display: flex; flex-direction: column; gap: 8px; max-height: 150px; overflow-y: auto; }
                .log-entry { font-size: 0.6rem; line-height: 1.4; opacity: 0.8; }
                .entry-ts { color: #FFF; font-weight: 800; }
                .entry-hash { color: #00FF00; word-break: break-all; }
                .empty-log { font-size: 0.65rem; opacity: 0.5; font-style: italic; }

                .chat-input-area { padding: 2rem; }
                .input-field-wrapper { display: flex; padding: 8px; border-radius: 18px; }
                .input-field-wrapper input { flex: 1; background: transparent; border: none; padding: 12px 18px; color: var(--text-primary); font-weight: 600; font-size: 1rem; }
                .send-btn { width: 44px; height: 44px; background: var(--text-primary); color: var(--bg-color); border: none; border-radius: 12px; display: flex; align-items: center; justify-content: center; cursor: pointer; }
                .telemetry-card { padding: 1.25rem; display: flex; flex-direction: column; gap: 8px; }
                .telemetry-card .value { font-size: 1.5rem; font-weight: 800; color: var(--text-primary); }
                .id-box { background: #F5F5F7; border: 1px solid var(--border-color); padding: 2rem; border-radius: 20px; width: 100%; margin: 2rem 0; text-align: center; }
                .id-value { font-size: 1.8rem; font-weight: 900; color: var(--accent-color); font-family: 'JetBrains Mono', monospace; }

                /* Orchestration timeline */
                .orchestration-page { height: 100vh; display: flex; align-items: center; justify-content: center; background: var(--bg-color); }
                .orchestration-container { width: 100%; max-width: 900px; padding: 4rem; text-align: center; }
                .agent-timeline { display: flex; justify-content: space-between; margin-top: 4rem; margin-bottom: 5rem; position: relative; }
                .agent-step { display: flex; flex-direction: column; align-items: center; gap: 1rem; position: relative; z-index: 10; flex: 1; opacity: 0.3; transition: all 0.5s; }
                .agent-step.active { opacity: 1; color: var(--text-primary); }
                .node-icon { width: 56px; height: 56px; background: white; border: 1px solid rgba(0,0,0,0.05); border-radius: 16px; display: flex; align-items: center; justify-content: center; }
                .current .node-icon { background: var(--accent-color); border: none; box-shadow: 0 0 30px rgba(88, 86, 214, 0.2); animation: pulse 2s infinite; color: white; }
                .node-title { font-weight: 700; font-size: 0.8rem; }
                .node-status { font-size: 0.6rem; font-weight: 800; color: #34C759; }
                .node-line { position: absolute; top: 28px; left: calc(50% + 40px); width: calc(100% - 80px); height: 1px; background: rgba(0,0,0,0.05); z-index: 1; }
                .sim-logs { padding: 2rem; text-align: left; font-family: 'JetBrains Mono', monospace; font-size: 0.85rem; background: white; border: 1px solid rgba(0,0,0,0.05); }
                .diagnosis-card { padding: 1.5rem; background: white; border: 1px solid var(--accent-color); box-shadow: 0 8px 20px rgba(88, 86, 214, 0.1); margin-bottom: 2rem; border-radius: 16px; }
                .diag-name { font-weight: 800; color: var(--text-primary); margin-bottom: 8px; font-size: 0.95rem; }
                .back-nav-btn { background: transparent; border: none; color: var(--text-secondary); display: flex; align-items: center; gap: 8px; font-weight: 600; cursor: pointer; }
                
                @keyframes pulse { 0% { transform: scale(1); } 50% { transform: scale(1.05); } 100% { transform: scale(1); } }
            `}</style>
        </div>
    );
}

const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
