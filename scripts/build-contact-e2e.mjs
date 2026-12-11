#!/usr/bin/env node
/**
 * Gera um build separado (`.next-contact`) com o formulário de contato habilitado.
 * A home é estática, então o estado do formulário é decidido no build.
 */
import { spawnSync } from 'node:child_process';
import { CONTACT_ENV } from '../e2e-contact/env.mjs';

const result = spawnSync('npx', ['next', 'build'], { stdio: 'inherit', env: { ...process.env, ...CONTACT_ENV } });
process.exit(result.status ?? 1);
