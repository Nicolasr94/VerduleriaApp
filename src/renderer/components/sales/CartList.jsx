import React from 'react';

function CartList({ items, onRemoveItem, onUpdateQuantity }) {
    return (
        <div style={{
            flex: 1,
            overflow: 'auto',
            backgroundColor: 'var(--bg-secondary)',
            borderRadius: '8px',
            border: '1px solid var(--border-color)'
        }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', color: 'var(--text-primary)' }}>
                <thead style={{ position: 'sticky', top: 0, backgroundColor: 'var(--bg-primary)' }}>
                    <tr>
                        <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>Producto</th>
                        <th style={{ padding: '1rem', textAlign: 'right', borderBottom: '1px solid var(--border-color)' }}>Precio</th>
                        <th style={{ padding: '1rem', textAlign: 'center', borderBottom: '1px solid var(--border-color)' }}>Cant.</th>
                        <th style={{ padding: '1rem', textAlign: 'right', borderBottom: '1px solid var(--border-color)' }}>Subtotal</th>
                        <th style={{ padding: '1rem', textAlign: 'center', borderBottom: '1px solid var(--border-color)' }}>Acción</th>
                    </tr>
                </thead>
                <tbody>
                    {items.length === 0 ? (
                        <tr>
                            <td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                No hay productos en la venta actual.
                            </td>
                        </tr>
                    ) : (
                        items.map((item) => (
                            <tr key={item.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                <td style={{ padding: '1rem' }}>{item.name}</td>
                                <td style={{ padding: '1rem', textAlign: 'right' }}>${item.price.toFixed(2)}</td>
                                <td style={{ padding: '1rem', textAlign: 'center' }}>
                                    <input
                                        type="number"
                                        value={item.quantity}
                                        min="0.1"
                                        step="0.1"
                                        onChange={(e) => onUpdateQuantity(item.id, parseFloat(e.target.value))}
                                        style={{
                                            width: '60px',
                                            padding: '0.25rem',
                                            textAlign: 'center',
                                            backgroundColor: 'var(--bg-primary)',
                                            border: '1px solid var(--border-color)',
                                            color: 'var(--text-primary)',
                                            borderRadius: '4px'
                                        }}
                                    />
                                </td>
                                <td style={{ padding: '1rem', textAlign: 'right' }}>${(item.price * item.quantity).toFixed(2)}</td>
                                <td style={{ padding: '1rem', textAlign: 'center' }}>
                                    <button
                                        onClick={() => onRemoveItem(item.id)}
                                        style={{
                                            background: 'transparent',
                                            border: 'none',
                                            color: '#ef4444',
                                            fontSize: '1.2rem',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        ✕
                                    </button>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
}

export default CartList;
