// src/lib/crypto.js
import * as ed from '@noble/ed25519'

export async function generateKeyPair() {
  const privateKey = crypto.getRandomValues(new Uint8Array(32))  // ← стандартный Web Crypto
  const publicKey  = await ed.getPublicKeyAsync(privateKey)
  return {
    privateKeyHex: ed.etc.bytesToHex(privateKey),
    publicKeyHex:  ed.etc.bytesToHex(publicKey),
  }
}

export async function signChallenge(privateKeyHex, challengeHex) {
  const priv      = ed.etc.hexToBytes(privateKeyHex)
  const msg       = ed.etc.hexToBytes(challengeHex)
  const signature = await ed.signAsync(msg, priv)
  return ed.etc.bytesToHex(signature)
}