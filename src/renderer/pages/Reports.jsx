import React, { useState, useMemo } from 'react';
import { useProducts } from '../context/ProductContext';

function Reports() {
    const { products } = useProducts();
    const [sortConfig, setSortConfig] = useState({ key: 'marginPercent', direction: 'desc' });

    const reportData = useMemo(() => {
        return products.map(product => {
            const cost = parseFloat(product.cost) || 0;
            const price = parseFloat(product.price) || 0;
            const marginAmount = price - cost;
            const marginPercent = cost > 0 ? (marginAmount / cost) * 100 : 0;

            return {
                ...product,
                cost,
                price,
                marginAmount,
                marginPercent
            };
        });
    }, [products]);

    const sortedData = useMemo(() => {
        let sortableItems = [...reportData];
        if (sortConfig.key !== null) {
            sortableItems.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) {
                    return sortConfig.direction === 'ascending' ? -1 : 1;
                }
                if (a[sortConfig.key] > b[sortConfig.key]) {
                    return sortConfig.direction === 'ascending' ? 1 : -1;
                }
                return 0;
            });
        }
        return sortableItems;
    }, [reportData, sortConfig]);

    const requestSort = (key) => {
        let direction = 'ascending';
        if (sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const getMarginColor = (percent) => {
        if (percent >= 40) return 'var(--accent-primary)'; // Green
        if (percent >= 20) return '#f59e0b'; // Yellow/Orange
        return '#ef4444'; // Red
    };

    return (
        <div style={{ padding: '2rem' }}>
            <h1 style={{ marginTop: 0, marginBottom: '2rem' }}>Reporte de Márgenes</h1>

            <div style={{
                background: 'var(--bg-secondary)',
                borderRadius: '12px',
                border: '1px solid var(--border-color)',
                overflow: 'hidden'
            }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', color: 'var(--text-primary)' }}>
                    <thead style={{ background: 'var(--bg-primary)' }}>
                        <tr>
                            <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>Producto</th>
                            <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>Categoría</th>
                            <th style={{ padding: '1rem', textAlign: 'right', borderBottom: '1px solid var(--border-color)' }}>Costo</th>
                            <th style={{ padding: '1rem', textAlign: 'right', borderBottom: '1px solid var(--border-color)' }}>Precio Venta</th>
                            <th style={{ padding: '1rem', textAlign: 'right', borderBottom: '1px solid var(--border-color)' }}>Ganancia ($)</th>
                            <th
                                onClick={() => requestSort('marginPercent')}
                                style={{
                                    padding: '1rem',
                                    textAlign: 'right',
                                    borderBottom: '1px solid var(--border-color)',
                                    cursor: 'pointer',
                                    userSelect: 'none',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'flex-end',
                                    gap: '0.5rem'
                                }}
                            >
                                Margen (%)
                                <span>{sortConfig.key === 'marginPercent' ? (sortConfig.direction === 'ascending' ? '↑' : '↓') : ''}</span>
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {sortedData.map(item => (
                            <tr key={item.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                <td style={{ padding: '1rem' }}>{item.name}</td>
                                <td style={{ padding: '1rem' }}>
                                    <span style={{
                                        padding: '0.25rem 0.5rem',
                                        borderRadius: '4px',
                                        background: 'rgba(255,255,255,0.05)',
                                        fontSize: '0.85rem'
                                    }}>
                                        {item.category}
                                    </span>
                                </td>
                                <td style={{ padding: '1rem', textAlign: 'right', color: 'var(--text-secondary)' }}>${item.cost.toFixed(2)}</td>
                                <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 'bold' }}>${item.price.toFixed(2)}</td>
                                <td style={{ padding: '1rem', textAlign: 'right', color: 'var(--accent-primary)' }}>+${item.marginAmount.toFixed(2)}</td>
                                <td style={{ padding: '1rem', textAlign: 'right' }}>
                                    <span style={{
                                        color: getMarginColor(item.marginPercent),
                                        fontWeight: 'bold',
                                        padding: '0.25rem 0.5rem',
                                        borderRadius: '4px',
                                        background: `${getMarginColor(item.marginPercent)}15`
                                    }}>
                                        {item.marginPercent.toFixed(1)}%
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default Reports;
