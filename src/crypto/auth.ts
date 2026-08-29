// function arrayBufferToBase64(buffer: ArrayBuffer) {
//   const bytes = new Uint8Array(buffer);

//   let binary = '';

//   for (let i = 0; i < bytes.byteLength; i++) {
//     binary += String.fromCharCode(bytes[i]);
//   }

//   return btoa(binary);
// }

// export function base64ToArrayBuffer(base64: string) {
//   const binary = atob(base64);

//   const bytes = new Uint8Array(binary.length);

//   for (let i = 0; i < binary.length; i++) {
//     bytes[i] = binary.charCodeAt(i);
//   }

//   return bytes.buffer;
// }

// export function generateSalt() {
//   const salt = crypto.getRandomValues(new Uint8Array(16));

//   return arrayBufferToBase64(salt.buffer);
// }

// export async function createPasswordVerifier(
//   password: string,
//   saltBase64: string
// ) {
//   const encoder = new TextEncoder();

//   const passwordKey = await crypto.subtle.importKey(
//     'raw',
//     encoder.encode(password),
//     'PBKDF2',
//     false,
//     ['deriveBits']
//   );

//   const salt = base64ToArrayBuffer(saltBase64);

//   const derivedBits = await crypto.subtle.deriveBits(
//     {
//       name: 'PBKDF2',
//       salt,
//       iterations: 600000,
//       hash: 'SHA-256',
//     },
//     passwordKey,
//     256
//   );

//   return arrayBufferToBase64(derivedBits);
// }


function arrayBufferToBase64(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer);

  let binary = '';

  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }

  return btoa(binary);
}


export function base64ToArrayBuffer(
  base64: string
) {
  const binary = atob(base64);

  const bytes = new Uint8Array(
    binary.length
  );

  for (
    let i = 0;
    i < binary.length;
    i++
  ) {
    bytes[i] = binary.charCodeAt(i);
  }

  return bytes.buffer;
}


export function generateSalt() {
  const salt = crypto.getRandomValues(
    new Uint8Array(16)
  );

  return arrayBufferToBase64(
    salt.buffer
  );
}


/*
 * Create password verifier.
 *
 * Used only for verifying that the entered
 * password is correct.
 */
export async function createPasswordVerifier(
  password: string,
  saltBase64: string
) {
  const encoder = new TextEncoder();

  const passwordKey =
    await crypto.subtle.importKey(
      'raw',
      encoder.encode(password),
      'PBKDF2',
      false,
      ['deriveBits']
    );


  const salt =
    base64ToArrayBuffer(
      saltBase64
    );


  const derivedBits =
    await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt,
        iterations: 600000,
        hash: 'SHA-256',
      },
      passwordKey,
      256
    );


  return arrayBufferToBase64(
    derivedBits
  );
}


/*
 * Derive the AES-256-GCM session key.
 *
 * IMPORTANT:
 * This is deterministic.
 *
 * Same password + same salt
 * always produces the same key.
 *
 * Therefore files encrypted with this key
 * can be decrypted after logging in again.
 */
export async function deriveSessionKey(
  password: string,
  saltBase64: string
): Promise<CryptoKey> {
  const encoder = new TextEncoder();


  /*
   * Import password as PBKDF2 key material.
   */
  const passwordKey =
    await crypto.subtle.importKey(
      'raw',
      encoder.encode(password),
      'PBKDF2',
      false,
      ['deriveKey']
    );


  const salt =
    base64ToArrayBuffer(
      saltBase64
    );


  /*
   * Derive AES-256-GCM key.
   */
  const sessionKey =
    await crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt,
        iterations: 600000,
        hash: 'SHA-256',
      },
      passwordKey,
      {
        name: 'AES-GCM',
        length: 256,
      },
      false,
      [
        'encrypt',
        'decrypt',
      ]
    );


  return sessionKey;
}