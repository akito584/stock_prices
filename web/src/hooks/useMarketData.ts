import { useState, useEffect } from 'react';
import { PriceData, ApiResponse } from '../types';

export const useMarketData = (refreshInterval = 10000) => {
    const [data, setData] = useState<PriceData[]>([]);
    const [loading, setLoading] = useState(true);
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
    const [error, setError] = useState<string | null>(null);

    const fetchData = async () => {
        try {
            const res = await fetch('/api/prices');

            if (!res.ok) {
                const text = await res.text();
                // 簡易的なエラー解析
                console.error(`API Error (${res.status}):`, text);
                setError(`Server Error: ${res.status}`);
                return;
            }

            const json: ApiResponse = await res.json();

            if (json.error) {
                console.error('API Context Error:', json.error);
                setError(json.error);
                return;
            }

            if (json.data) {
                setData(json.data);
                setLastUpdated(new Date());
                setError(null);
            }
        } catch (e: any) {
            console.error('Fetch Exception:', e);
            setError(e.message || 'Unknown Error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, refreshInterval);
        return () => clearInterval(interval);
    }, [refreshInterval]);

    return { data, loading, error, lastUpdated, refetch: fetchData };
};
