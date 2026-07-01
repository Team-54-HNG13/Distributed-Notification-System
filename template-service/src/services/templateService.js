import { pool } from '../db.js';

export const TemplateService = {
  async getAll() {
    const { rows } = await pool.query('SELECT * FROM templates ORDER BY id DESC');
    return rows;
  },

  async getById(id) {
    const { rows } = await pool.query('SELECT * FROM templates WHERE id = $1', [id]);
    return rows[0] ?? null;
  },

  async getByName(name) {
    const { rows } = await pool.query('SELECT * FROM templates WHERE name = $1', [name]);
    return rows[0] ?? null;
  },

  async create({ name, language, content, subject }) {
    const { rows } = await pool.query(
      'INSERT INTO templates (name, language, subject, content) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, language, subject ?? null, content]
    );
    return rows[0];
  },

  async upsert({ name, language, content, subject }) {
    const { rows } = await pool.query(
      `INSERT INTO templates (name, language, subject, content)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (name) DO UPDATE
         SET language = EXCLUDED.language,
             subject  = EXCLUDED.subject,
             content  = EXCLUDED.content
       RETURNING *`,
      [name, language, subject ?? null, content]
    );
    return rows[0];
  },

  async update(id, { name, language, content, subject }) {
    const { rows } = await pool.query(
      'UPDATE templates SET name=$1, language=$2, subject=$3, content=$4 WHERE id=$5 RETURNING *',
      [name, language, subject ?? null, content, id]
    );
    return rows[0] ?? null;
  },

  async delete(id) {
    const checkResult = await pool.query('SELECT id FROM templates WHERE id = $1', [id]);
    if (checkResult.rows.length === 0) return false;
    const { rows } = await pool.query('DELETE FROM templates WHERE id=$1 RETURNING *', [id]);
    return rows.length > 0;
  }
};
