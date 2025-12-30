import { PriceData } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { format } from 'date-fns';

interface PriceChartProps {
    data: PriceData[];
    loading: boolean;
}

export default function PriceChart({ data, loading }: PriceChartProps) {
    // Format huge numbers to JPY
    const formatJPY = (val: number) => {
        return new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' }).format(val);
    };

    if (loading) {
        return (
            <div className="h-[400px] w-full flex items-center justify-center text-slate-500 animate-pulse">
                INITIALIZING NEURAL LINK...
            </div>
        );
    }

    return (
        <div className="h-[400px] w-full">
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
                    />
                    <ReferenceLine x={Date.now() / 1000} stroke="#facc15" strokeDasharray="3 3" label={{ value: "NOW", fill: "#facc15", position: 'insideTopRight' }} />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}
