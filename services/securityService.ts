
/**
 * SpendSmart Security Service
 * Implements AES-GCM 256-bit End-to-End Encryption
 */

const ALGO = 'AES-GCM';

async function deriveKey(pin: string, salt: Uint8Array) {
  const encoder = new TextEncoder();
  const baseKey = await window.crypto.subtle.importKey(
    'raw',
    encoder.encode(pin),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 100000,
      hash: 'SHA-256',
    },
    baseKey,
    { name: ALGO, length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptData(data: any, pin: string): Promise<string> {
  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(pin, salt);
  
  const encoder = new TextEncoder();
  const encrypted = await window.crypto.subtle.encrypt(
    { name: ALGO, iv },
    key,
    encoder.encode(JSON.stringify(data))
  );

  const combined = new Uint8Array(salt.length + iv.length + encrypted.byteLength);
  combined.set(salt);
  combined.set(iv, salt.length);
  combined.set(new Uint8Array(encrypted), salt.length + iv.length);

  return btoa(String.fromCharCode(...combined));
}

export async function decryptData(cipherText: string, pin: string): Promise<any> {
  try {
    const combined = new Uint8Array(
      atob(cipherText).split('').map(c => c.charCodeAt(0))
    );
    
    const salt = combined.slice(0, 16);
    const iv = combined.slice(16, 28);
    const encrypted = combined.slice(28);
    
    const key = await deriveKey(pin, salt);
    const decrypted = await window.crypto.subtle.decrypt(
      { name: ALGO, iv },
      key,
      encrypted
    );
    
    const decoder = new TextDecoder();
    return JSON.parse(decoder.decode(decrypted));
  } catch (e) {
    throw new Error("Invalid Master PIN or corrupted vault.");
  }
}
