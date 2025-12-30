import { Pool } from 'pg';

const pool = new Pool({
    user: process.env.PGUSER || 'user',
    password: process.env.PGPASSWORD || 'password',
    host: process.env.PGHOST || 'db',
    port: parseInt(process.env.PGPORT || '5432'),
    database: process.env.PGDATABASE || 'market_db',
    ssl: false
});

export const query = async (text: string, params?: any[]) => {
    const start = Date.now();
    try {
        const res = await pool.query(text, params);
        const duration = Date.now() - start;
        console.log('executed query', { text, duration, rows: res.rowCount });
        return res;
    } catch (err) {
        console.error('Query Error', { text, error: err });
        throw err;
    }
};
