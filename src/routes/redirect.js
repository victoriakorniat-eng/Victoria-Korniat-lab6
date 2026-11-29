import { Router } from 'express';
import { db } from '../db.js';
import { HttpError } from '../errors.js';

const router = Router();

router.get('/:code', async (req, res) => {
  // Лічильник збільшується і адреса читається одним атомарним запитом
  const row = await db.oneOrNone(
    'UPDATE links SET clicks = clicks + 1 WHERE code = $1 RETURNING original_url',
    [req.params.code],
  );
  if (!row) throw new HttpError(404, 'NOT_FOUND', 'Коротке посилання не знайдено');
  res.redirect(302, row.original_url);
});

export default router;