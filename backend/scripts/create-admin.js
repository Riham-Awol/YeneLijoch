#!/usr/bin/env node
/*
 * Provision a staff account from the command line (there is NO default admin password anywhere).
 *
 *   npm run admin:create -- --email you@example.org --name "Your Name"                  (first Super Administrator)
 *   npm run admin:create -- --email ed@example.org --name "Editor" --role STORY_EDITOR
 *
 * The password is typed at a hidden prompt (twice). For non-interactive environments only
 * (e.g. a one-off Render shell), set ADMIN_PASSWORD in the environment for that single command.
 *
 * Creating a SUPER_ADMIN is refused when an active Super Administrator already exists,
 * unless --allow-additional-super-admin is passed. Later accounts are normally created by a
 * Super Administrator in the admin dashboard (Team page).
 */
import { parseArgs } from 'node:util';
import readline from 'node:readline';
import { prisma } from '../src/lib/prisma.js';
import { hashPassword } from '../src/lib/password.js';
import { emailSchema } from '../src/modules/auth/auth.schemas.js';
import { adminPasswordSchema } from '../src/modules/admin/admin.schemas.js';
import { ADMIN_ROLES } from '../src/modules/admin/permissions.js';

function fail(msg) {
  console.error(`\n✖ ${msg}\n`);
  process.exit(1);
}

function promptHidden(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl._writeToOutput = (s) => {
      if (s.includes(question)) rl.output.write(s);
    };
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write('\n');
      resolve(answer);
    });
  });
}

async function main() {
  const { values } = parseArgs({
    options: {
      email: { type: 'string' },
      name: { type: 'string' },
      role: { type: 'string', default: 'SUPER_ADMIN' },
      'allow-additional-super-admin': { type: 'boolean', default: false },
    },
  });

  const email = emailSchema.safeParse(values.email ?? '');
  if (!email.success) fail('Provide a valid --email');
  if (!values.name || values.name.trim().length < 2) fail('Provide --name "Full Name"');
  const role = values.role.toUpperCase();
  if (!ADMIN_ROLES.includes(role)) fail(`--role must be one of: ${ADMIN_ROLES.join(', ')}`);

  if (role === 'SUPER_ADMIN' && !values['allow-additional-super-admin']) {
    const existing = await prisma.adminUser.count({ where: { role: 'SUPER_ADMIN', isActive: true } });
    if (existing > 0) fail('An active Super Administrator already exists. Use the admin dashboard, or pass --allow-additional-super-admin.');
  }
  if (await prisma.adminUser.findUnique({ where: { email: email.data } })) fail('A staff account with this email already exists.');

  let password = process.env.ADMIN_PASSWORD;
  if (!password) {
    if (!process.stdin.isTTY) fail('No terminal available for the password prompt. Set ADMIN_PASSWORD for this command only.');
    password = await promptHidden('Password (min 12 characters, letters and numbers): ');
    const again = await promptHidden('Repeat password: ');
    if (password !== again) fail('Passwords do not match.');
  }
  const checked = adminPasswordSchema.safeParse(password);
  if (!checked.success) fail(checked.error.issues.map((i) => i.message).join('; '));

  const user = await prisma.adminUser.create({
    data: { email: email.data, fullName: values.name.trim(), role, passwordHash: await hashPassword(password) },
  });
  console.log(`\n✔ Created ${role} ${user.email} (id ${user.id}). Sign in at the admin dashboard.\n`);
}

main()
  .catch((e) => fail(e.message))
  .finally(() => prisma.$disconnect());
