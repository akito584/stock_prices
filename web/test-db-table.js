const { Pool } = require('pg');

const pool = new Pool({
    user: 'user',
    password: 'password',
    host: 'localhost',
    port: 5432,
    database: 'market_db',
    ssl: false
});

(async () => {
    try {
        const client = await pool.connect();

        // Check for table existence
        const res = await client.query("SELECT to_regclass('public.market_prices')");
        console.log('Table market_prices:', res.rows[0].to_regclass);

        if (!res.rows[0].to_regclass) {
            console.error('Table does not exist!');
        } else {
            // Try the actual query
            try {
                const historySql = `
                  SELECT extract(epoch from created_at) as timestamp, price 
                  FROM market_prices 
                  ORDER BY created_at DESC 
                  LIMIT 5;
                `;
                const queryRes = await client.query(historySql);
                console.log('Query success, rows:', queryRes.rowCount);
            } catch (qErr) {
                console.error('Query failed:', qErr.message);
            }
        }

        client.release();
        process.exit(0);
    } catch (err) {
        console.error('Connection failed:', err);
        process.exit(1);
    }
})();
