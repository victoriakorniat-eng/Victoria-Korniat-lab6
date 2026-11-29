import { Router } from 'express';
import { db } from '../db.js';
import { HttpError } from '../errors.js';
import { parseUrl, parseAlias, requireObject } from '../validation.js';
import { generateCode } from '../code.js';

const router = Router();
const BASE_URL = process.env.BASE_URL ?? 'http://localhost:8080';
const UNIQUE_VIOLATION = '23505';

const toDto = (row) => ({
  code: row.code,
  shortUrl: `${BASE_URL}/${row.code}`,
  originalUrl: row.original_url,
  createdAt: row.created_at.toISOString(),
  clicks: row.clicks,
});

const insertLink = (code, url) =>
  db.one('INSERT INTO links (code, original_url) VALUES ($1, $2) RETURNING *', [code, url]);

// POST /api/links
router.post('/', async (req, res) => {
  const body = requireObject(req.body);
  const url = parseUrl(body.url);
  let row;

  if (body.alias !== undefined) {
    const alias = parseAlias(body.alias);
    try {
      row = await insertLink(alias, url);
    } catch (err) {
      if (err.code === UNIQUE_VIOLATION) {
        throw new HttpError(409, 'ALIAS_TAKEN', `Alias "${alias}" уже зайнятий`);
      }
      throw err;
    }
  } else {
    for (let attempt = 0; attempt < 5 && !row; attempt++) {
      try {
        row = await insertLink(generateCode(), url);
      } catch (err) {
        if (err.code !== UNIQUE_VIOLATION) throw err; // збіг коду: пробуємо ще раз
      }
    }
    if (!row) throw new Error('Не вдалося згенерувати унікальний код');
  }

  res
    .status(201)
    .location(`${BASE_URL}/api/links/${row.code}`)
    .json(toDto(row));
});

// GET /api/links
router.get('/', async (req, res) => {
  const rows = await db.any('SELECT * FROM links ORDER BY created_at DESC, id DESC');
  res.json(rows.map(toDto));
});

// GET /api/links/:code
router.get('/:code', async (req, res) => {
  const row = await db.oneOrNone('SELECT * FROM links WHERE code = $1', [req.params.code]);
  if (!row) throw new HttpError(404, 'NOT_FOUND', 'Посилання не знайдено');
  res.json(toDto(row));
});

// PATCH /api/links/:code
router.patch('/:code', async (req, res) => {
  const body = requireObject(req.body);
  const url = parseUrl(body.url);
  const row = await db.oneOrNone(
    'UPDATE links SET original_url = $1 WHERE code = $2 RETURNING *',
    [url, req.params.code],
  );
  if (!row) throw new HttpError(404, 'NOT_FOUND', 'Посилання не знайдено');
  res.json(toDto(row));
});

// DELETE /api/links/:code
router.delete('/:code', async (req, res) => {
  const result = await db.result('DELETE FROM links WHERE code = $1', [req.params.code]);
  if (result.rowCount === 0) throw new HttpError(404, 'NOT_FOUND', 'Посилання не знайдено');
  res.status(204).end();
});

export default router;