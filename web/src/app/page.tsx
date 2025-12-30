'use client';

import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { format } from 'date-fns';

type PriceData = {
    timestamp: number;
    price: number;
    type: 'history' | 'prediction';
};

export default function Home() {
    const [data, setData] = useState<PriceData[]>([]);
    const [loading, setLoading] = useState(true);
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

    const fetchData = async () => {
        try {
            const res = await fetch('/api/prices');
            const json = await res.json();
            if (json.data) {
                setData(json.data);
                setLastUpdated(new Date());
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData(); // Initial fetch
        const interval = setInterval(fetchData, 10000); // Poll every 10s
        return () => clearInterval(interval);
    }, []);

    // Calculate formatted stats
    const currentPrice = data.length > 0
        ? data.filter(d => d.type === 'history').slice(-1)[0]?.price
        : 0;

    // Format huge numbers to JPY
    const formatJPY = (val: number) => {
        return new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' }).format(val);
    };

    return (
        <main className="min-h-screen bg-slate-900 text-slate-100 p-8 font-mono">
            {/* Header */}
            <header className="mb-8 flex justify-between items-end border-b border-slate-700 pb-4">
                <div>
                    <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
                        Market Predictor AI
                    </h1>
                    <p className="text-sm text-slate-400 mt-1">
                        Real-time BTC/JPY Analysis & Future Forecasting
                    </p>
                </div>
                <div className="text-right">
                    <div className="text-xs text-slate-500">CURRENT PRICE</div>
                    <div className="text-4xl font-bold text-green-400 tracking-tighter">
                        {currentPrice ? formatJPY(currentPrice) : 'LOADING...'}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                        Last Updated: {lastUpdated?.toLocaleTimeString()}
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

                {/* Chart Section */}
                <div className="lg:col-span-3 bg-slate-800 rounded-xl p-6 shadow-2xl border border-slate-700">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-semibold flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
                            Price Trend (24h + Prediction)
                        </h2>
                        <div className="flex gap-2">
                            <span className="px-3 py-1 bg-cyan-500/10 text-cyan-400 text-xs rounded-full border border-cyan-500/20">
                                History
                            </span>
                            <span className="px-3 py-1 bg-yellow-500/10 text-yellow-400 text-xs rounded-full border border-yellow-500/20 border-dashed">
                                Prediction
                            </span>
                        </div>
                    </div>

                    <div className="h-[400px] w-full">
                        {loading ? (
                            <div className="h-full flex items-center justify-center text-slate-500 animate-pulse">
                                INITIALIZING NEURAL LINK...
                            </div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={data}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                                    <XAxis
                                        dataKey="timestamp"
                                        type="number"
                                        domain={['auto', 'auto']}
                                        tickFormatter={(unix) => format(new Date(unix * 1000), 'HH:mm')}
                                        stroke="#94a3b8"
                                        tick={{ fontSize: 12 }}
                                    />
                                    <YAxis
                                        domain={['auto', 'auto']}
                                        stroke="#94a3b8"
                                        tickFormatter={(val) => `¥${(val / 1000000).toFixed(2)}M`}
                                        tick={{ fontSize: 12 }}
                                        width={80}
                                    />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f1f5f9' }}
                                        labelFormatter={(unix) => format(new Date(unix * 1000), 'yyyy-MM-dd HH:mm:ss')}
                                        formatter={(val: number) => [formatJPY(val), 'Price']}
                                    />
                                    {/* History Line */}
                                    <Line
                                        type="monotone"
                                        dataKey="price"
                                        stroke="#22d3ee"
                                        strokeWidth={2}
                                        dot={false}
                                        activeDot={{ r: 6 }}
                                        isAnimationActive={false}
                                    // Filter logic handled in component (or render two lines if needed)
                                    />
                                    {/* Prediction Line (Visualized by splitting data or using different styling is complex in one Line component,
                      so we accept simple rendering for now, distinguishing by 'type' in tooltip ideally, 
                      or adding a reference line at 'now') */}
                                    <ReferenceLine x={Date.now() / 1000} stroke="#facc15" strokeDasharray="3 3" label={{ value: "NOW", fill: "#facc15", position: 'insideTopRight' }} />
                                </LineChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>

                {/* Status Panel */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
                        <h3 className="text-slate-400 text-sm mb-4">SYSTEM STATUS</h3>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span>Database</span>
                                <span className="text-green-400 font-bold text-sm">ONLINE</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span>Trader Bot</span>
                                <span className="text-green-400 font-bold text-sm">ACTIVE</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span>AI Engine</span>
                                <span className="text-yellow-400 font-bold text-sm">LEARNING</span>
                            </div>
                        </div>

                        <div className="mt-6 pt-6 border-t border-slate-700">
                            <h4 className="text-xs text-slate-500 mb-2">NEXT PREDICTION</h4>
                            <div className="text-xl font-mono text-yellow-400">
                                {data.length > 0 && data[data.length - 1].type === 'prediction'
                                    ? formatJPY(data[data.length - 1].price)
                                    : 'Computing...'}
                            </div>
                            <div className="text-xs text-slate-500 text-right mt-1">
                                Target: +10 min
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}
