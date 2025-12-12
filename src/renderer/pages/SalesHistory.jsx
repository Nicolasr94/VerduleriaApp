import React, { useState } from 'react';
import { useProducts } from '../context/ProductContext';

function SalesHistory() {
    const { salesHistory } = useProducts();
    const [selectedSale, setSelectedSale] = useState(null);

    const formatDate = (isoString) => {
        return new Date(isoString).toLocaleString();
    };

    return (
        <div style={{ padding: '2rem', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <h1 style={{ marginTop: 0, marginBottom: '2rem' }}>Historial de Ventas</h1>

            <div style={{ display: 'flex', gap: '2rem', height: '100%', overflow: 'hidden' }}>
                {/* List of Sales */}
                <div style={{ flex: 1, overflow: 'auto', backgroundColor: 'var(--bg-secondary)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', color: 'var(--text-primary)' }}>
                        <thead style={{ backgroundColor: 'var(--bg-primary)', position: 'sticky', top: 0 }}>
                            <tr>
                                <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>Fecha</th>
                                <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>Método</th>
                                <th style={{ padding: '1rem', textAlign: 'right', borderBottom: '1px solid var(--border-color)' }}>Total</th>
                                <th style={{ padding: '1rem', textAlign: 'center', borderBottom: '1px solid var(--border-color)' }}>Acción</th>
                            </tr>
                        </thead>
                        <tbody>
                            {salesHistory.length === 0 ? (
                                <tr>
                                    <td colSpan="4" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                        No hay ventas registradas.
                                    </td>
                                </tr>
                            ) : (
                                salesHistory.map((sale) => (
                                    <tr key={sale.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                        <td style={{ padding: '1rem' }}>{formatDate(sale.date)}</td>
                                        <td style={{ padding: '1rem', textTransform: 'capitalize' }}>{sale.paymentMethod}</td>
                                        <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 'bold' }}>${sale.total.toFixed(2)}</td>
                                        <td style={{ padding: '1rem', textAlign: 'center' }}>
                                            <button
                                                onClick={() => setSelectedSale(sale)}
                                                style={{
                                                    padding: '0.5rem 1rem',
                                                    background: selectedSale?.id === sale.id ? 'var(--accent-primary)' : 'rgba(255,255,255,0.1)',
                                                    border: 'none',
                                                    borderRadius: '4px',
                                                    color: selectedSale?.id === sale.id ? '#fff' : 'var(--text-primary)',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                Ver Detalle
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Sale Detail View */}
                {selectedSale && (
                    <div style={{
                        width: '350px',
                        backgroundColor: 'var(--bg-secondary)',
                        borderRadius: '8px',
                        border: '1px solid var(--border-color)',
                        padding: '1.5rem',
                        overflow: 'auto'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h3 style={{ margin: 0 }}>Detalle de Venta</h3>
                            <button onClick={() => setSelectedSale(null)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1.2rem' }}>✕</button>
                        </div>

                        <div style={{ marginBottom: '1.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                            <p style={{ margin: '0 0 0.5rem 0' }}>ID: {selectedSale.id}</p>
                            <p style={{ margin: 0 }}>Fecha: {formatDate(selectedSale.date)}</p>
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <h4 style={{ margin: '0 0 1rem 0', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>Productos</h4>
                            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                                {selectedSale.items.map((item, index) => (
                                    <li key={index} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                                        <div>
                                            <div style={{ fontWeight: 'bold' }}>{item.name}</div>
                                            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                                {item.quantity} {item.unit || 'kg'} x ${item.price}
                                            </div>
                                        </div>
                                        <div style={{ fontWeight: 'bold' }}>
                                            ${(item.quantity * item.price).toFixed(2)}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                <span>Método de Pago:</span>
                                <span style={{ textTransform: 'capitalize' }}>{selectedSale.paymentMethod}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--accent-primary)' }}>
                                <span>Total:</span>
                                <span>${selectedSale.total.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default SalesHistory;
