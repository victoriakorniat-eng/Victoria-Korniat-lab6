import { HttpError } from './errors.js';

const ALIAS_RE = /^[A-Za-z0-9_-]{3,32}$/;
const RESERVED = new Set(['api', 'docs', 'health']);

export function parseUrl(value) {
  if (typeof value !== 'string' || value.length === 0 || value.length > 2048) {
    throw new HttpError(400, 'INVALID_URL', 'url має бути рядком довжиною до 2048 символів');
  }
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw new HttpError(400, 'INVALID_URL', 'url не є коректною адресою');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new HttpError(400, 'INVALID_URL', 'Дозволені лише адреси http та https');
  }
  return parsed.href;
}

export function parseAlias(value) {
  if (typeof value !== 'string' || !ALIAS_RE.test(value)) {
    throw new HttpError(
      400,
      'INVALID_ALIAS',
      'alias: 3–32 символи, дозволені літери, цифри, дефіс і підкреслення',
    );
  }
  if (RESERVED.has(value.toLowerCase())) {
    throw new HttpError(400, 'INVALID_ALIAS', 'Цей alias зарезервовано сервісом');
  }
  return value;
}

export function requireObject(body) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(
      400,
      'INVALID_BODY',
      'Очікується JSON-об\'єкт із заголовком Content-Type: application/json',
    );
  }
  return body;
}