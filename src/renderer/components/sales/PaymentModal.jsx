import React, { useState, useEffect } from 'react';

function PaymentModal({ total, isOpen, onClose, onConfirm }) {
    const [paymentMethod, setPaymentMethod] = useState('efectivo');
    const [amountTendered, setAmountTendered] = useState('');
    const [change, setChange] = useState(0);

    useEffect(() => {
        if (isOpen) {
            setPaymentMethod('efectivo');
            setAmountTendered('');
            setChange(0);
        }
    }, [isOpen]);

    useEffect(() => {
        if (paymentMethod === 'efectivo' && amountTendered) {
            const tendered = parseFloat(amountTendered);
            if (!isNaN(tendered)) {
                setChange(tendered - total);
            } else {
                setChange(0);
            }
        } else {
            setChange(0);
        }
    }, [amountTendered, total, paymentMethod]);

    if (!isOpen) return null;

    const handleConfirm = () => {
        if (paymentMethod === 'efectivo' && (parseFloat(amountTendered) < total || !amountTendered)) {
            alert('El monto abonado debe ser mayor o igual al total.');
            return;
        }
        onConfirm({ method: paymentMethod, amountTendered: parseFloat(amountTendered) || total, change });
    };

    const methods = [
        { id: 'efectivo', label: 'Efectivo', icon: '💵' },
        { id: 'tarjeta', label: 'Tarjeta', icon: '💳' },
        { id: 'transferencia', label: 'Transferencia', icon: '🏦' },
        { id: 'mercadopago', label: 'Mercado Pago', icon: '🤝' },
    ];

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            backdropFilter: 'blur(5px)'
        }}>
            <div style={{
                backgroundColor: 'var(--bg-secondary)',
                width: '600px',
                borderRadius: '16px',
                border: '1px solid var(--border-color)',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column'
            }}>
                {/* Header */}
                <div style={{
                    padding: '1.5rem',
                    borderBottom: '1px solid var(--border-color)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    backgroundColor: 'var(--bg-primary)'
                }}>
                    <h2 style={{ margin: 0, fontSize: '1.5rem' }}>Confirmar Pago</h2>
                    <button
                        onClick={onClose}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--text-secondary)',
                            fontSize: '1.5rem',
                            cursor: 'pointer'
                        }}
                    >✕</button>
                </div>

                <div style={{ display: 'flex', flex: 1 }}>
                    {/* Left: Summary */}
                    <div style={{
                        width: '40%',
                        padding: '2rem',
                        backgroundColor: 'rgba(15, 23, 42, 0.5)',
                        borderRight: '1px solid var(--border-color)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'center'
                    }}>
                        <span style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Total a Pagar</span>
                        <div style={{ fontSize: '3rem', fontWeight: 'bold', color: 'var(--accent-primary)' }}>
                            ${total.toFixed(2)}
                        </div>
                    </div>

                    {/* Right: Methods & Input */}
                    <div style={{ width: '60%', padding: '2rem' }}>
                        <h3 style={{ marginTop: 0, marginBottom: '1rem', color: 'var(--text-secondary)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Método de Pago</h3>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '2rem' }}>
                            {methods.map(m => (
                                <button
                                    key={m.id}
                                    onClick={() => setPaymentMethod(m.id)}
                                    style={{
                                        padding: '1rem',
                                        borderRadius: '8px',
                                        border: paymentMethod === m.id ? '2px solid var(--accent-primary)' : '1px solid var(--border-color)',
                                        backgroundColor: paymentMethod === m.id ? 'rgba(16, 185, 129, 0.1)' : 'var(--bg-primary)',
                                        color: paymentMethod === m.id ? 'var(--accent-primary)' : 'var(--text-primary)',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        gap: '0.5rem',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    <span style={{ fontSize: '1.5rem' }}>{m.icon}</span>
                                    <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>{m.label}</span>
                                </button>
                            ))}
                        </div>

                        {paymentMethod === 'efectivo' && (
                            <div style={{ marginBottom: '2rem', animation: 'fadeIn 0.3s ease' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Abona con:</label>
                                <div style={{ position: 'relative' }}>
                                    <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}>$</span>
                                    <input
                                        type="text"
                                        inputMode="decimal"
                                        value={amountTendered}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            // Allow only numbers and one decimal point
                                            if (/^\d*\.?\d*$/.test(val)) {
                                                setAmountTendered(val);
                                            }
                                        }}
                                        placeholder="0.00"
                                        autoFocus
                                        style={{
                                            width: '100%',
                                            padding: '1rem 1rem 1rem 2.5rem',
                                            fontSize: '1.5rem',
                                            backgroundColor: 'var(--bg-primary)',
                                            border: '1px solid var(--border-color)',
                                            borderRadius: '8px',
                                            color: 'var(--text-primary)',
                                            outline: 'none'
                                        }}
                                    />
                                </div>
                                {change >= 0 && (
                                    <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', backgroundColor: 'rgba(16, 185, 129, 0.1)', borderRadius: '8px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                                        <span style={{ color: 'var(--accent-primary)', fontWeight: 'bold' }}>Vuelto:</span>
                                        <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--accent-primary)' }}>${change.toFixed(2)}</span>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'flex-end', gap: '1rem', backgroundColor: 'var(--bg-primary)' }}>
                    <button
                        onClick={onClose}
                        style={{
                            padding: '0.75rem 1.5rem',
                            borderRadius: '8px',
                            border: '1px solid var(--border-color)',
                            backgroundColor: 'transparent',
                            color: 'var(--text-primary)',
                            fontSize: '1rem',
                            fontWeight: '500'
                        }}
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={handleConfirm}
                        style={{
                            padding: '0.75rem 2rem',
                            borderRadius: '8px',
                            border: 'none',
                            backgroundColor: 'var(--accent-primary)',
                            color: '#fff',
                            fontSize: '1rem',
                            fontWeight: 'bold',
                            boxShadow: '0 4px 6px -1px rgba(16, 185, 129, 0.4)'
                        }}
                    >
                        Confirmar Cobro
                    </button>
                </div>
            </div>
        </div>
    );
}

export default PaymentModal;
