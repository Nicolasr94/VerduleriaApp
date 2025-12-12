import React from 'react';

function PaymentPanel({ total, onCharge }) {
    return (
        <div style={{
            width: '300px',
            backgroundColor: 'var(--bg-secondary)',
            padding: '1.5rem',
            borderLeft: '1px solid var(--border-color)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
        }}>
            <div>
                <h2 style={{ marginTop: 0, color: 'var(--text-secondary)' }}>Resumen</h2>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', fontSize: '1.1rem' }}>
                    <span>Subtotal</span>
                    <span>${total.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', fontSize: '1.1rem' }}>
                    <span>Impuestos</span>
                    <span>$0.00</span>
                </div>
                <div style={{
                    borderTop: '2px solid var(--border-color)',
                    paddingTop: '1rem',
                    marginTop: '1rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '2rem',
                    fontWeight: 'bold',
                    color: 'var(--accent-primary)'
                }}>
                    <span>Total</span>
                    <span>${total.toFixed(2)}</span>
                </div>
            </div>

            <button
                onClick={onCharge}
                disabled={total === 0}
                style={{
                    width: '100%',
                    padding: '1.5rem',
                    fontSize: '1.5rem',
                    fontWeight: 'bold',
                    backgroundColor: total > 0 ? 'var(--accent-primary)' : 'var(--bg-primary)',
                    color: total > 0 ? '#fff' : 'var(--text-secondary)',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: total > 0 ? 'pointer' : 'not-allowed',
                    transition: 'background-color 0.2s'
                }}
                onMouseOver={(e) => { if (total > 0) e.target.style.backgroundColor = 'var(--accent-hover)' }}
                onMouseOut={(e) => { if (total > 0) e.target.style.backgroundColor = 'var(--accent-primary)' }}
            >
                COBRAR
            </button>
        </div>
    );
}

export default PaymentPanel;
