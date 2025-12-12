import React from 'react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';
import { format, subDays, startOfDay, isSameDay } from 'date-fns';
import { es } from 'date-fns/locale';

const SalesChart = ({ salesHistory }) => {
    // Generate data for the last 7 days
    const data = React.useMemo(() => {
        const last7Days = Array.from({ length: 7 }, (_, i) => {
            const date = subDays(new Date(), 6 - i);
            return {
                date: date,
                dateStr: format(date, 'dd MMM', { locale: es }),
                total: 0
            };
        });

        // Aggregate sales by day
        salesHistory.forEach(sale => {
            const saleDate = new Date(sale.date);
            const dayData = last7Days.find(d => isSameDay(d.date, saleDate));
            if (dayData) {
                dayData.total += sale.total;
            }
        });

        return last7Days;
    }, [salesHistory]);

    return (
        <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
                <AreaChart
                    data={data}
                    margin={{
                        top: 10,
                        right: 30,
                        left: 0,
                        bottom: 0,
                    }}
                >
                    <defs>
                        <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                    <XAxis
                        dataKey="dateStr"
                        stroke="var(--text-secondary)"
                        tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                        tickLine={false}
                        axisLine={false}
                    />
                    <YAxis
                        stroke="var(--text-secondary)"
                        tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => `$${value}`}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'var(--bg-secondary)',
                            borderColor: 'var(--border-color)',
                            color: 'var(--text-primary)',
                            borderRadius: '8px'
                        }}
                        itemStyle={{ color: 'var(--accent-primary)' }}
                        formatter={(value) => [`$${value.toFixed(2)}`, 'Ventas']}
                    />
                    <Area
                        type="monotone"
                        dataKey="total"
                        stroke="var(--accent-primary)"
                        fillOpacity={1}
                        fill="url(#colorTotal)"
                        strokeWidth={3}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
};

export default SalesChart;
