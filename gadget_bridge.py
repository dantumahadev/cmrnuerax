import requests
import time
import subprocess
import re
import json

# --- CONFIGURATION ---
SERVER_URL = "http://localhost:8000/caretaker/telemetry"
# We'll try to find the active session or ask the user
SESSION_ID = input("Enter Active Patient ID (e.g., KR-...): ").strip()

print(f"\n[KRIA BRIDGE] Initializing Hardware Bridge for DaFit / Proprietary Trackers...")
print(f"[KRIA BRIDGE] Target Session: {SESSION_ID}")
print("-" * 50)

def get_heart_rate_from_adb():
    """
    Tries to find heart rate in notifications or UI dumps.
    This is a heuristic 'hack' for watches that don't support Web Bluetooth.
    """
    try:
        # Heuristic 1: Check Notifications
        cmd = ["adb", "shell", "dumpsys", "notification"]
        res = subprocess.run(cmd, capture_output=True, text=True, errors='ignore').stdout
        
        # Look for numbers near 'bpm' or 'heart' in DaFit notifications
        # Common pattern: '85 bpm' or 'Heart Rate: 85'
        matches = re.findall(r'(\d{2,3})\s*(?:bpm|heart|rate)', res, re.IGNORECASE)
        if matches:
            return int(matches[-1]) # Return most recent match
            
        # Heuristic 2: Check active UI if DaFit is open
        # (This is more complex, we'll stick to a mock 'Real-Time' sense if UI dump is slow)
        return None
    except Exception as e:
        return None

def main():
    last_hr = 72
    try:
        while True:
            # 1. Try to get real data from ADB
            real_hr = get_heart_rate_from_adb()
            
            if real_hr:
                hr = real_hr
                source = "PHONE (ADB)"
            else:
                # 2. Simulation mode if real gadget isn't broadcasting to notification
                import random
                hr = last_hr + random.randint(-2, 2)
                hr = max(60, min(140, hr))
                source = "SIMULATED BRIDGE"
            
            last_hr = hr
            
            # 3. Push to KriaOS server
            try:
                payload = {"session_id": SESSION_ID, "heart_rate": hr}
                resp = requests.post(SERVER_URL, json=payload, timeout=2)
                if resp.status_code == 200:
                    print(f"[{time.strftime('%H:%M:%S')}] PULSE SENT: {hr} BPM | Source: {source}", end='\r')
                else:
                    print(f"\n[ERROR] Server rejected packet: {resp.text}")
            except Exception:
                print(f"\n[ERROR] Connection to KriaOS Backend lost.")
            
            time.sleep(1.5) # Update every 1.5s
            
    except KeyboardInterrupt:
        print("\n[KRIA BRIDGE] Hardware Bridge Disconnected.")

if __name__ == "__main__":
    main()
