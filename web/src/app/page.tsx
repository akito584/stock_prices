'use client';

import { useMarketData } from '../hooks/useMarketData';
import PriceChart from '../components/PriceChart';
import StatusPanel from '../components/StatusPanel';

export default function Home() {
    const { data, loading, error, lastUpdated } = useMarketData();

    // Current Price Calculation
    const currentPrice = data.length > 0
        ? data.filter(d => d.type === 'history').slice(-1)[0]?.price
        : 0;

    const formatJPY = (val: number) => {
        return new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' }).format(val);
    };

    if (error) {
        return (
            <main className="min-h-screen bg-slate-900 text-red-400 flex items-center justify-center p-8">
                <div className="text-center">
                    <h1 className="text-2xl font-bold mb-2">SYSTEM FAILURE</h1>
                    <p>{error}</p>
                    <p className="text-sm text-slate-500 mt-4">Check database connection or API logs.</p>
                </div>
            </main>
        );
    }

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

                    <PriceChart data={data} loading={loading} />
                </div>

                {/* Status Panel */}
                <div className="lg:col-span-1 space-y-6">
                    <StatusPanel data={data} lastUpdated={lastUpdated} />
                </div>
            </div>
        </main>
    );
}
