import os
import json
import base64
from cryptography.fernet import Fernet
from cryptography.hazmat.primitives import hashes
import hashlib
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC

# FOR HACKATHON DEMO: We generate and store a persistent master key in a local hidden file.
# This ensures a unique key for the installation without hardcoding it.
SECRET_SALT = b'kria_os_healthcare_pro'
KEY_FILE = os.path.join(os.path.dirname(__file__), ".kria_master.key")

def _get_master_key():
    """Retrieves or generates a persistent master key."""
    if os.path.exists(KEY_FILE):
        with open(KEY_FILE, 'r') as f:
            return f.read().strip()
    else:
        import secrets
        import string
        new_key = ''.join(secrets.choice(string.ascii_letters + string.digits) for _ in range(32))
        with open(KEY_FILE, 'w') as f:
            f.write(new_key)
        return new_key

def _get_fernet():
    master_key = _get_master_key()
    kdf = PBKDF2HMAC(
        algorithm=hashes.SHA256(),
        length=32,
        salt=SECRET_SALT,
        iterations=100000,
    )
    key = base64.urlsafe_b64encode(kdf.derive(master_key.encode()))
    return Fernet(key)

def encrypt_data(data: dict) -> str:
    """Encrypts a dictionary into a secure base64 string."""
    f = _get_fernet()
    json_str = json.dumps(data)
    token = f.encrypt(json_str.encode())
    return token.decode()

def decrypt_data(token_str: str) -> dict:
    """Decrypts a secure token back into a dictionary."""
    f = _get_fernet()
    try:
        decoded = f.decrypt(token_str.encode())
        return json.loads(decoded.decode())
    except Exception as e:
        print(f"[Security] Decryption failed: {e}")
        return {}

def secure_save(filepath: str, data: dict):
    """Saves encrypted data to disk."""
    encrypted = encrypt_data(data)
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(encrypted)

def secure_load(filepath: str) -> dict:
    """Loads and decrypts data from disk."""
    if not os.path.exists(filepath):
        return {}
    with open(filepath, 'r', encoding='utf-8') as f:
        encrypted = f.read()
    return decrypt_data(encrypted)

def generate_integrity_seal(data: dict) -> str:
    """Generates a SHA-256 cryptographic hash of the data for the audit trail."""
    json_str = json.dumps(data, sort_keys=True)
    return hashlib.sha256(json_str.encode()).hexdigest()
