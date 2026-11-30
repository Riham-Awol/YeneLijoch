#!/usr/bin/env node
// Prints fresh random secrets to paste into backend/.env (never commit them).
import { randomBytes } from 'node:crypto';

const s = () => randomBytes(48).toString('base64url');
console.log(`JWT_ACCESS_SECRET=${s()}\nJWT_ADMIN_ACCESS_SECRET=${s()}\nTOKEN_HASH_SECRET=${s()}`);
