import argon2 from 'argon2';

// OWASP-recommended argon2id parameters (19 MiB, 2 iterations).
const OPTIONS = { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 };

export const hashPassword = (plain) => argon2.hash(plain, OPTIONS);

export async function verifyPassword(hash, plain) {
  try {
    return await argon2.verify(hash, plain);
  } catch {
    return false;
  }
}

let dummyHash;
/** Spend the same time as a real check when the account does not exist (prevents user enumeration by timing). */
export async function verifyAgainstDummy(plain) {
  dummyHash ??= await hashPassword('dummy-password-for-timing-only');
  await verifyPassword(dummyHash, plain);
  return false;
}
