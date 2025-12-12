import React, { useState, useMemo } from 'react';
import { useProducts } from '../context/ProductContext';
import TrendChart from './TrendChart';
import {
    format,
    subDays,
    subMonths,
    subYears,
    startOfDay,
    endOfDay,
    isWithinInterval,
    eachDayOfInterval,
    eachMonthOfInterval,
    startOfMonth,
    endOfMonth,
    isSameDay,
    isSameMonth
} from 'date-fns';
import { es } from 'date-fns/locale';

const AnalyticsSection = () => {
    const { products, salesHistory, wasteHistory } = useProducts();
    const [timeRange, setTimeRange] = useState('week'); // 'week', 'month', 'year'
    const [dataType, setDataType] = useState('sales'); // 'sales', 'waste'
    const [selectedProduct, setSelectedProduct] = useState('all'); // 'all' or productId

    const chartData = useMemo(() => {
        const now = new Date();
        let startDate;
        let interval;
        let dateFormat;
        let isSameFn;

        // 1. Determine Date Range and Granularity
        if (timeRange === 'week') {
            startDate = subDays(now, 6);
            interval = eachDayOfInterval({ start: startDate, end: now });
            dateFormat = 'dd MMM';
            isSameFn = isSameDay;
        } else if (timeRange === 'month') {
            startDate = subDays(now, 30);
            interval = eachDayOfInterval({ start: startDate, end: now });
            dateFormat = 'dd MMM';
            isSameFn = isSameDay;
        } else { // year
            startDate = subMonths(now, 11);
            interval = eachMonthOfInterval({ start: startDate, end: now });
            dateFormat = 'MMM yyyy';
            isSameFn = isSameMonth;
        }

        // 2. Initialize Data Points
        const dataPoints = interval.map(date => ({
            date,
            dateStr: format(date, dateFormat, { locale: es }),
            value: 0
        }));

        // 3. Aggregate Data
        if (dataType === 'sales') {
            salesHistory.forEach(sale => {
                const saleDate = new Date(sale.date);
                if (saleDate >= startDate && saleDate <= now) {
                    // Filter by product if selected
                    let saleValue = 0;
                    if (selectedProduct === 'all') {
                        saleValue = sale.total;
                    } else {
                        // Find items in this sale that match selected product
                        const matchingItems = sale.items.filter(item => item.id === parseInt(selectedProduct));
                        saleValue = matchingItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
                    }

                    // Add to correct data point
                    const point = dataPoints.find(p => isSameFn(p.date, saleDate));
                    if (point) {
                        point.value += saleValue;
                    }
                }
            });
        } else { // waste
            wasteHistory.forEach(waste => {
                const wasteDate = new Date(waste.date);
                if (wasteDate >= startDate && wasteDate <= now) {
                    // Filter by product
                    if (selectedProduct !== 'all' && waste.productId !== parseInt(selectedProduct)) {
                        return;
                    }

                    // Calculate value (cost * quantity)
                    const wasteValue = (waste.cost || 0) * waste.quantity;

                    const point = dataPoints.find(p => isSameFn(p.date, wasteDate));
                    if (point) {
                        point.value += wasteValue;
                    }
                }
            });
        }

        return dataPoints;
    }, [salesHistory, wasteHistory, timeRange, dataType, selectedProduct]);

    return (
        <div style={{
            background: 'var(--bg-secondary)',
            padding: '1.5rem',
            borderRadius: '12px',
            border: '1px solid var(--border-color)',
            marginBottom: '2rem'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                <h3 style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', textTransform: 'uppercase' }}>
                    Análisis de {dataType === 'sales' ? 'Ventas' : 'Mermas'}
                </h3>

                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {/* Data Type Toggle */}
                    <select
                        value={dataType}
                        onChange={(e) => setDataType(e.target.value)}
                        style={{
                            padding: '0.5rem',
                            borderRadius: '6px',
                            background: 'var(--bg-primary)',
                            color: 'var(--text-primary)',
                            border: '1px solid var(--border-color)'
                        }}
                    >
                        <option value="sales">Ventas ($)</option>
                        <option value="waste">Mermas (Costo $)</option>
                    </select>

                    {/* Time Range Toggle */}
                    <select
                        value={timeRange}
                        onChange={(e) => setTimeRange(e.target.value)}
                        style={{
                            padding: '0.5rem',
                            borderRadius: '6px',
                            background: 'var(--bg-primary)',
                            color: 'var(--text-primary)',
                            border: '1px solid var(--border-color)'
                        }}
                    >
                        <option value="week">Últimos 7 días</option>
                        <option value="month">Últimos 30 días</option>
                        <option value="year">Último Año</option>
                    </select>

                    {/* Product Filter */}
                    <select
                        value={selectedProduct}
                        onChange={(e) => setSelectedProduct(e.target.value)}
                        style={{
                            padding: '0.5rem',
                            borderRadius: '6px',
                            background: 'var(--bg-primary)',
                            color: 'var(--text-primary)',
                            border: '1px solid var(--border-color)',
                            maxWidth: '150px'
                        }}
                    >
                        <option value="all">Todos los productos</option>
                        {products.map(p => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            <TrendChart
                data={chartData}
                dataKey={dataType}
                color={dataType === 'sales' ? 'var(--accent-primary)' : '#ef4444'} // Green for sales, Red for waste
                title={dataType === 'sales' ? 'Ventas' : 'Pérdida'}
            />
        </div>
    );
};

export default AnalyticsSection;
