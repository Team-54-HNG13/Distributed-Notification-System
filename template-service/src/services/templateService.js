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

  async create({ name, language, content }) {
    const { rows } = await pool.query(
      'INSERT INTO templates (name, language, content) VALUES ($1, $2, $3) RETURNING *',
      [name, language, content]
    );
    return rows[0];
  },

  async update(id, { name, language, content }) {
    const { rows } = await pool.query(
      'UPDATE templates SET name=$1, language=$2, content=$3 WHERE id=$4 RETURNING *',
      [name, language, content, id]
    );
    return rows[0] ?? null;
  },

  async delete(id) {
    await pool.query('DELETE FROM templates WHERE id=$1', [id]);
    return true;
  }
};