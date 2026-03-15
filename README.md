# 🩺 KRIA OS — AI-Powered Remote Healthcare & Accessibility Ecosystem

**KriaOS** is a comprehensive, secure, and intelligent telehealth platform designed for **early diagnosis, predictive risk monitoring, and automated hospital workflow optimization.** Specifically targeting rural and underserved populations, it translates complex medical data into actionable clinical insights while providing state-of-the-art accessibility for patients with diverse physical challenges.

---

## 🎯 Core Objective
Build a secure, end-to-end intelligent healthcare ecosystem that:
- **Collects** patient data remotely (symptoms, vitals, history).
- **Predicts** health risks using advanced AI models.
- **Triage** patients with high accuracy (ESI-based classifications).
- **Secures** sensitive data using robust AES-256 encryption.
- **Automates** hospital resources (bed allotment, surge prediction).

---

## ✨ Specialized Modules

### 1. 🧠 AI Diagnostic & Triage Hub
*Predictive risk monitoring and clinical classification.*
- **ESI-Inspired Triage**: Uses Llama-3.3-70B to classify conditions as **EMERGENCY**, **URGENT**, or **ROUTINE**.
- **Multi-Vector Analysis**: Analyzes symptoms + Vitals (HR, O2 Sat, Temp) + Medical History to detect clinical deterioration.
- **Safety Labeling**: Automatically tags patients with critical alerts like *Fall Risk*, *Cardiac Monitor Required*, or *Isolation*.
- **Explainable AI**: Provides detailed clinical justifications and recommended immediate actions for every assessment.

### 2. 📊 Predictive Analytics Engine (Hospital Dashboard)
*Visualizing data for proactive resource management.*
- **Temporal Surge Prediction**: Real-time graph showing 24h outpatient velocity and ICU demand probability.
- **Weighted Health Scorer (WHS)**: A mathematical breakdown of patient risk using the formula `∑(ωᵢ · χᵢ) → P(E)`.
- **Automated Bed Allotment**: High-precision allotment planning (Scale-1 to Scale-5) based on real-time surge variance.
- **Capacity Monitoring**: Instant visibility into total beds, active booking requests, and emergency-reserved (ER) slots.

### 3. 🤖 Autonomous Caretaker Agent (Remote Care)
*Proactive patient follow-up and clinical automation.*
- **Intelligent OCR Vision**: Powered by Groq Vision (llama-3.2-11b-vision) to transcribe and parse handwritten prescriptions and PDF discharge summaries.
- **Proactive Check-ins**: Generates patient-specific follow-up questions tailored to their exact surgery and medication schedule.
- **Emergency Protocol**: Hand-free **emergency dialing** via ADB if the agent detects life-threatening symptoms (e.g., *shortness of breath*).
- **Clinical Reports**: Generates professional markdown recovery reports for doctors at the end of a monitoring session.

### 4. 🔒 Privacy & Security Layer
*Medical-grade security for patient data at rest.*
- **AES-256 Encryption**: All patient sessions are stored in encrypted `.kria` files using Fernet encryption.
- **Unique Master Keys**: Implements a decentralized key management strategy where each installation generates a persistent, unique master key (`.kria_master.key`).
- **Data Integrity**: Ensures patient sessions are protected from unauthorized access even if the physical storage is compromised.

### 5. 👁️ Neuro-Accessibility Suite
*Hands-free control for paralyzed and blind patients.*
- **Neural-Blink Speller**: High-accuracy ocular navigation using MediaPipe.
    - *Left/Right Blink*: Navigate the Phrase Grid.
    - *Double/Synchronous Blink*: Select and Speak.
- **Triple-Tap Blind Mode**: Tactile interface for visual impairment that redirects to voice agents.
- **Personaplex (Jarvis)**: A neural voice bridge allowing laptop-to-phone hands-free control via ADB.

---

## 🛠️ Technical Architecture

- **Engine**: FastAPI (Python 3.10+) & Node.js
- **Intelligence**: Groq Llama-3.1/3.3 (70B), Groq Vision (11B)
- **Computer Vision**: Google MediaPipe FaceLandmarker
- **Encryption**: AES-256 (Fernet with PBKDF2 Key Derivation)
- **Automation**: Android Debug Bridge (ADB) for hardware-level control
- **Frontend**: React (Vite) with Premium Glassmorphic UI & Recharts

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Python 3.10+
- Node.js & NPM
- ADB (Android Debug Bridge)

### 2. Installation
```bash
# Clone and install frontend dependencies
npm install

# Setup backend environment
pip install -r backend/requirements.txt
```

### 3. Execution
1.  **Start Frontend**: `npm run dev` (Access at `localhost:5173`)
2.  **Start AI Backend**: `python backend/server.py`
3.  **Bridge Device (Optional)**: If using a phone, run `adb reverse tcp:8000 tcp:8000` and `adb reverse tcp:5173 tcp:5173`.

---

## 🏆 Project Significance
This platform addresses the critical gap in rural healthcare by shifting from **reactive emergency care** to **proactive predictive monitoring.** By combining high-fidelity AI diagnostics with autonomous accessibility tools, KriaOS ensures that quality healthcare is accessible, secure, and intelligent—regardless of a patient's physical location or ability.

---
*Developed for the AI-Powered Medical Innovation Challenge — Empowering the Next Billion.*
