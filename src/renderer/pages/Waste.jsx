import React, { useState } from 'react';
import { useProducts } from '../context/ProductContext';
import ProductSearch from '../components/sales/ProductSearch';

function Waste() {
    const { products, wasteHistory, recordWaste } = useProducts();
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [quantity, setQuantity] = useState('');
    const [reason, setReason] = useState('');

    const handleSearch = (productOrQuery) => {
        if (typeof productOrQuery === 'object') {
            setSelectedProduct(productOrQuery);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!selectedProduct || !quantity) return;

        if (parseFloat(quantity) > selectedProduct.stock) {
            alert('La cantidad de merma no puede ser mayor al stock actual.');
            return;
        }

        recordWaste(selectedProduct.id, quantity, reason);

        // Reset form
        setSelectedProduct(null);
        setQuantity('');
        setReason('');
        alert('Merma registrada correctamente.');
    };

    const formatDate = (isoString) => {
        return new Date(isoString).toLocaleString();
    };

    return (
        <div style={{ padding: '2rem', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <h1 style={{ marginTop: 0, marginBottom: '2rem' }}>Gestión de Mermas</h1>

            <div style={{ display: 'flex', gap: '2rem', height: '100%', overflow: 'hidden' }}>

                {/* Formulario de Registro */}
                <div style={{ width: '400px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div style={{ background: 'var(--bg-secondary)', padding: '1.5rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                        <h3 style={{ marginTop: 0, marginBottom: '1.5rem' }}>Registrar Nueva Merma</h3>

                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Buscar Producto</label>
                            <ProductSearch onSearch={handleSearch} products={products} />
                        </div>

                        {selectedProduct && (
                            <div style={{ marginBottom: '1.5rem', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '6px' }}>
                                <div style={{ fontWeight: 'bold' }}>{selectedProduct.name}</div>
                                <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                    Stock Actual: {selectedProduct.stock} {selectedProduct.unit || 'kg'}
                                </div>
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Cantidad ({selectedProduct?.unit || 'kg'})</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={quantity}
                                    onChange={(e) => setQuantity(e.target.value)}
                                    disabled={!selectedProduct}
                                    style={{
                                        width: '100%',
                                        padding: '0.75rem',
                                        background: 'var(--bg-primary)',
                                        border: '1px solid var(--border-color)',
                                        borderRadius: '6px',
                                        color: 'var(--text-primary)',
                                        fontSize: '1rem'
                                    }}
                                    required
                                />
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Motivo (Opcional)</label>
                                <textarea
                                    value={reason}
                                    onChange={(e) => setReason(e.target.value)}
                                    placeholder="Ej: Podrido, Dañado, Vencido..."
                                    disabled={!selectedProduct}
                                    style={{
                                        width: '100%',
                                        padding: '0.75rem',
                                        background: 'var(--bg-primary)',
                                        border: '1px solid var(--border-color)',
                                        borderRadius: '6px',
                                        color: 'var(--text-primary)',
                                        fontSize: '1rem',
                                        minHeight: '80px',
                                        resize: 'vertical'
                                    }}
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={!selectedProduct}
                                style={{
                                    width: '100%',
                                    padding: '1rem',
                                    background: selectedProduct ? '#ef4444' : 'var(--border-color)',
                                    color: '#fff',
                                    border: 'none',
                                    borderRadius: '6px',
                                    fontWeight: 'bold',
                                    cursor: selectedProduct ? 'pointer' : 'not-allowed',
                                    opacity: selectedProduct ? 1 : 0.5
                                }}
                            >
                                Registrar Pérdida
                            </button>
                        </form>
                    </div>
                </div>

                {/* Historial de Mermas */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    <h3 style={{ marginTop: 0, marginBottom: '1rem' }}>Historial de Pérdidas</h3>
                    <div style={{ flex: 1, overflow: 'auto', background: 'var(--bg-secondary)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', color: 'var(--text-primary)' }}>
                            <thead style={{ background: 'var(--bg-primary)', position: 'sticky', top: 0 }}>
                                <tr>
                                    <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>Fecha</th>
                                    <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>Producto</th>
                                    <th style={{ padding: '1rem', textAlign: 'right', borderBottom: '1px solid var(--border-color)' }}>Cantidad</th>
                                    <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>Motivo</th>
                                    <th style={{ padding: '1rem', textAlign: 'right', borderBottom: '1px solid var(--border-color)' }}>Costo Est.</th>
                                </tr>
                            </thead>
                            <tbody>
                                {wasteHistory.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                            No hay registros de mermas.
                                        </td>
                                    </tr>
                                ) : (
                                    wasteHistory.map(record => (
                                        <tr key={record.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                            <td style={{ padding: '1rem', fontSize: '0.9rem' }}>{formatDate(record.date)}</td>
                                            <td style={{ padding: '1rem', fontWeight: 'bold' }}>{record.productName}</td>
                                            <td style={{ padding: '1rem', textAlign: 'right', color: '#ef4444', fontWeight: 'bold' }}>
                                                -{record.quantity} {record.unit}
                                            </td>
                                            <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{record.reason || '-'}</td>
                                            <td style={{ padding: '1rem', textAlign: 'right' }}>
                                                ${(record.quantity * record.cost).toFixed(2)}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </div>
    );
}

export default Waste;
