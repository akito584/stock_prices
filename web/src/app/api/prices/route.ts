import { NextResponse } from 'next/server';
import { query } from '../../../lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        // 1. Fetch historical prices (limit to last 24 hours approximately)
        // Assuming 1 record per minute -> 60 * 24 = 1440 records
        const historySql = `
      SELECT extract(epoch from created_at) as timestamp, price 
      FROM market_prices 
      ORDER BY created_at DESC 
      LIMIT 1440;
    `;
        const historyResult = await query(historySql);

        // 2. Fetch future predictions
        // Only get predictions that target the future
        const predictSql = `
      SELECT extract(epoch from target_at) as timestamp, price 
      FROM predict_prices 
      WHERE target_at > NOW()
      ORDER BY target_at ASC;
    `;
        const predictResult = await query(predictSql);

        // Format data for frontend
        // Reverse history to show oldest -> newest
        const historyData = historyResult.rows.reverse().map((row: any) => ({
            timestamp: Number(row.timestamp),
            price: Number(row.price),
            type: 'history'
        }));

        const predictData = predictResult.rows.map((row: any) => ({
            timestamp: Number(row.timestamp),
            price: Number(row.price),
            type: 'prediction'
        }));

        return NextResponse.json({
            timestamp: Date.now(),
            data: [...historyData, ...predictData]
        });

    } catch (error: any) {
        console.error('Database Error:', error);
        return NextResponse.json({ error: 'Internal Server Error', details: error.message }, { status: 500 });
    }
}
