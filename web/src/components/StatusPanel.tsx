import { PriceData } from '../types';

interface StatusPanelProps {
    data: PriceData[];
    lastUpdated: Date | null;
}

export default function StatusPanel({ data, lastUpdated }: StatusPanelProps) {
    const formatJPY = (val: number) => {
        return new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' }).format(val);
    };

    return (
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
            {lastUpdated &&
                <div className="mt-4 text-[10px] text-slate-600 text-center">
                    Last Sync: {lastUpdated.toLocaleTimeString()}
                </div>
            }
        </div>
    );
}
