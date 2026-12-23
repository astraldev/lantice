const CIPHER = 'AES-GCM'
const EXCHANGE = { name: 'ECDH', namedCurve: 'P-256' }
const IV_SIZE_BYTES = 12
const KEY_SIZE_BITS = 256

export interface SharedKeyOptions {
  /** This device's key pair. */
  keyPair: CryptoKeyPair
  /** Base64 public key of the other device. */
  peerPublicKey: string
  /** Extra secret from the QR code, which never passes through the relay. Empty when typed. */
  secret: string
}

export interface CipherOptions {
  /** Plain text to seal, or sealed text to open. */
  text: string
  /** Key from `deriveSharedKey`. */
  key: CryptoKey
}

/** Create a one-time key pair for a single transfer. */
export function createKeyPair(): Promise<CryptoKeyPair> {
  return crypto.subtle.generateKey(EXCHANGE, false, ['deriveBits'])
}

/** Encode the public half of a key pair for the other device. */
export async function exportPublicKey(keyPair: CryptoKeyPair): Promise<string> {
  return toBase64(new Uint8Array(await crypto.subtle.exportKey('raw', keyPair.publicKey)))
}

/** Derive the key both devices share. The relay only ever sees the public halves. */
export async function deriveSharedKey(options: SharedKeyOptions): Promise<CryptoKey> {
  const peerKey = await crypto.subtle.importKey(
    'raw',
    fromBase64(options.peerPublicKey),
    EXCHANGE,
    false,
    [],
  )
  const shared = await crypto.subtle.deriveBits(
    { name: EXCHANGE.name, public: peerKey },
    options.keyPair.privateKey,
    KEY_SIZE_BITS,
  )
  const material = await crypto.subtle.importKey('raw', shared, 'HKDF', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    {
      name: 'HKDF',
      hash: 'SHA-256',
      salt: new TextEncoder().encode(options.secret),
      info: new TextEncoder().encode('practice-language-sync'),
    },
    material,
    { name: CIPHER, length: KEY_SIZE_BITS },
    false,
    ['encrypt', 'decrypt'],
  )
}

/** Encrypt text for the relay. */
export async function sealText(options: CipherOptions): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(IV_SIZE_BYTES))
  const sealed = await crypto.subtle.encrypt(
    { name: CIPHER, iv },
    options.key,
    new TextEncoder().encode(options.text),
  )
  const packed = new Uint8Array(IV_SIZE_BYTES + sealed.byteLength)
  packed.set(iv)
  packed.set(new Uint8Array(sealed), IV_SIZE_BYTES)
  return toBase64(packed)
}

/** Reverse `sealText`. Rejects when the key is wrong or the data was changed. */
export async function openText(options: CipherOptions): Promise<string> {
  const bytes = fromBase64(options.text)
  const opened = await crypto.subtle.decrypt(
    { name: CIPHER, iv: bytes.slice(0, IV_SIZE_BYTES) },
    options.key,
    bytes.slice(IV_SIZE_BYTES),
  )
  return new TextDecoder().decode(opened)
}

function toBase64(bytes: Uint8Array): string {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
}

function fromBase64(text: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(text), (char) => char.charCodeAt(0))
}
