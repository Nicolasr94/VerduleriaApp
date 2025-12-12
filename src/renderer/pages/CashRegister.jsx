import React, { useState, useMemo } from 'react';
import { useProducts } from '../context/ProductContext';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

function CashRegister() {
    const { cashSession, salesHistory, registerHistory, openRegister, closeRegister } = useProducts();
    const [initialCashInput, setInitialCashInput] = useState('');
    const [isClosing, setIsClosing] = useState(false);
    const [selectedClosure, setSelectedClosure] = useState(null);

    // Calculate session totals
    const sessionStats = useMemo(() => {
        if (!cashSession.isOpen || !cashSession.startTime) return null;

        const startTime = new Date(cashSession.startTime);

        // Filter sales that happened after the session started
        const sessionSales = salesHistory.filter(sale => new Date(sale.date) >= startTime);

        const cashSales = sessionSales
            .filter(sale => sale.paymentMethod === 'efectivo')
            .reduce((sum, sale) => sum + sale.total, 0);

        const digitalSales = sessionSales
            .filter(sale => sale.paymentMethod !== 'efectivo')
            .reduce((sum, sale) => sum + sale.total, 0);

        const totalSales = cashSales + digitalSales;
        const expectedCash = cashSession.initialCash + cashSales;

        return {
            cashSales,
            digitalSales,
            totalSales,
            expectedCash,
            salesCount: sessionSales.length
        };
    }, [cashSession, salesHistory]);

    const handleOpenRegister = (e) => {
        e.preventDefault();
        if (!initialCashInput) return;
        openRegister(initialCashInput);
        setInitialCashInput('');
    };

    const handleCloseRegister = () => {
        if (window.confirm('¿Estás seguro de que deseas cerrar la caja? Esto finalizará el turno actual.')) {
            closeRegister(sessionStats);
            setIsClosing(false);
            alert('Caja cerrada correctamente.');
        }
    };

    const getClosureSales = (closure) => {
        const start = new Date(closure.openedAt);
        const end = new Date(closure.closedAt);
        return salesHistory.filter(sale => {
            const saleDate = new Date(sale.date);
            return saleDate >= start && saleDate <= end;
        });
    };

    // STATE 1: Register Closed
    if (!cashSession.isOpen) {
        return (
            <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
                <div style={{ maxWidth: '600px', margin: '0 auto' }}>
                    <h1 style={{ textAlign: 'center', marginBottom: '2rem' }}>Apertura de Caja</h1>

                    <div style={{
                        background: 'var(--bg-secondary)',
                        padding: '2rem',
                        borderRadius: '12px',
                        border: '1px solid var(--border-color)',
                        textAlign: 'center',
                        marginBottom: '3rem'
                    }}>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                            Ingresa el monto de efectivo inicial (cambio) para comenzar el turno.
                        </p>

                        <form onSubmit={handleOpenRegister}>
                            <div style={{ marginBottom: '2rem', position: 'relative', maxWidth: '300px', margin: '0 auto 2rem' }}>
                                <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)', fontSize: '1.5rem' }}>$</span>
                                <input
                                    type="number"
                                    value={initialCashInput}
                                    onChange={(e) => setInitialCashInput(e.target.value)}
                                    placeholder="0.00"
                                    style={{
                                        width: '100%',
                                        padding: '1rem 1rem 1rem 2.5rem',
                                        fontSize: '2rem',
                                        textAlign: 'center',
                                        background: 'var(--bg-primary)',
                                        border: '1px solid var(--border-color)',
                                        borderRadius: '8px',
                                        color: 'var(--text-primary)',
                                        outline: 'none'
                                    }}
                                    autoFocus
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={!initialCashInput}
                                style={{
                                    background: 'var(--accent-primary)',
                                    color: '#fff',
                                    border: 'none',
                                    padding: '1rem 2rem',
                                    fontSize: '1.2rem',
                                    borderRadius: '8px',
                                    cursor: initialCashInput ? 'pointer' : 'not-allowed',
                                    opacity: initialCashInput ? 1 : 0.5,
                                    width: '100%',
                                    maxWidth: '300px'
                                }}
                            >
                                Abrir Caja
                            </button>
                        </form>
                    </div>
                </div>

                {/* History Section */}
                {registerHistory.length > 0 && (
                    <div>
                        <h2 style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', marginBottom: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '2rem' }}>Historial de Cierres</h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {registerHistory.map(record => (
                                <div key={record.id} style={{
                                    background: 'var(--bg-secondary)',
                                    padding: '1rem',
                                    borderRadius: '8px',
                                    border: '1px solid var(--border-color)',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center'
                                }}>
                                    <div>
                                        <div style={{ fontWeight: 'bold', marginBottom: '0.25rem' }}>
                                            {format(new Date(record.closedAt), "d 'de' MMMM, yyyy", { locale: es })}
                                        </div>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                            Cierre: {format(new Date(record.closedAt), "HH:mm")}
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{ color: 'var(--accent-primary)', fontWeight: 'bold' }}>
                                                ${record.expectedCash.toFixed(2)}
                                            </div>
                                            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                                Ventas: ${record.totalSales.toFixed(2)}
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => setSelectedClosure(record)}
                                            style={{
                                                background: 'var(--bg-primary)',
                                                border: '1px solid var(--border-color)',
                                                color: 'var(--text-primary)',
                                                padding: '0.5rem 1rem',
                                                borderRadius: '6px',
                                                cursor: 'pointer',
                                                fontSize: '0.9rem'
                                            }}
                                        >
                                            Ver Detalle
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Details Modal */}
                {selectedClosure && (
                    <div style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'rgba(0,0,0,0.7)',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        zIndex: 1000,
                        padding: '2rem'
                    }}>
                        <div style={{
                            background: 'var(--bg-secondary)',
                            borderRadius: '12px',
                            width: '100%',
                            maxWidth: '600px',
                            maxHeight: '80vh',
                            display: 'flex',
                            flexDirection: 'column',
                            border: '1px solid var(--border-color)'
                        }}>
                            <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Detalle de Ventas</h2>
                                <button
                                    onClick={() => setSelectedClosure(null)}
                                    style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', fontSize: '1.5rem', cursor: 'pointer' }}
                                >
                                    ×
                                </button>
                            </div>

                            <div style={{ padding: '1.5rem', overflowY: 'auto' }}>
                                <div style={{ marginBottom: '1.5rem', padding: '1rem', background: 'var(--bg-primary)', borderRadius: '8px' }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.9rem' }}>
                                        <div>
                                            <span style={{ color: 'var(--text-secondary)' }}>Apertura:</span>
                                            <div style={{ fontWeight: 'bold' }}>{format(new Date(selectedClosure.openedAt), "HH:mm")}</div>
                                        </div>
                                        <div>
                                            <span style={{ color: 'var(--text-secondary)' }}>Cierre:</span>
                                            <div style={{ fontWeight: 'bold' }}>{format(new Date(selectedClosure.closedAt), "HH:mm")}</div>
                                        </div>
                                        <div>
                                            <span style={{ color: 'var(--text-secondary)' }}>Efectivo Inicial:</span>
                                            <div style={{ fontWeight: 'bold' }}>${selectedClosure.initialCash.toFixed(2)}</div>
                                        </div>
                                        <div>
                                            <span style={{ color: 'var(--text-secondary)' }}>Total Ventas:</span>
                                            <div style={{ fontWeight: 'bold' }}>${selectedClosure.totalSales.toFixed(2)}</div>
                                        </div>
                                    </div>
                                </div>

                                <h3 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Transacciones</h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    {getClosureSales(selectedClosure).length === 0 ? (
                                        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>No hubo ventas en este turno.</p>
                                    ) : (
                                        getClosureSales(selectedClosure).map(sale => (
                                            <div key={sale.id} style={{
                                                padding: '0.75rem',
                                                borderBottom: '1px solid var(--border-color)',
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center'
                                            }}>
                                                <div>
                                                    <div style={{ fontSize: '0.9rem', fontWeight: 'bold' }}>
                                                        {format(new Date(sale.date), "HH:mm")}
                                                    </div>
                                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                                        {sale.items.length} productos • {sale.paymentMethod}
                                                    </div>
                                                </div>
                                                <div style={{ fontWeight: 'bold' }}>
                                                    ${sale.total.toFixed(2)}
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    // STATE 3: Closing Summary (Preview before confirm)
    if (isClosing) {
        return (
            <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
                <button
                    onClick={() => setIsClosing(false)}
                    style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                    ← Volver
                </button>

                <h1 style={{ marginTop: 0 }}>Cierre de Caja</h1>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                    Resumen del turno iniciado el {format(new Date(cashSession.startTime), "d 'de' MMMM 'a las' HH:mm", { locale: es })}
                </p>

                <div style={{ display: 'grid', gap: '1.5rem', marginBottom: '2rem' }}>
                    {/* Main Balance Card */}
                    <div style={{
                        background: 'var(--bg-secondary)',
                        padding: '2rem',
                        borderRadius: '12px',
                        border: '1px solid var(--accent-primary)',
                        boxShadow: '0 0 20px rgba(16, 185, 129, 0.1)'
                    }}>
                        <h2 style={{ marginTop: 0, color: 'var(--accent-primary)', textAlign: 'center', marginBottom: '2rem' }}>Balance de Efectivo</h2>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem', color: 'var(--text-secondary)' }}>
                                <span>Efectivo Inicial (Cambio)</span>
                                <span>+ ${cashSession.initialCash.toFixed(2)}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem', color: 'var(--text-secondary)' }}>
                                <span>Ventas en Efectivo</span>
                                <span>+ ${sessionStats.cashSales.toFixed(2)}</span>
                            </div>
                            <div style={{ height: '1px', background: 'var(--border-color)', margin: '0.5rem 0' }}></div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '2rem', fontWeight: 'bold' }}>
                                <span>Total Esperado</span>
                                <span style={{ color: 'var(--accent-primary)' }}>${sessionStats.expectedCash.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Other Info */}
                    <div style={{
                        background: 'var(--bg-secondary)',
                        padding: '1.5rem',
                        borderRadius: '12px',
                        border: '1px solid var(--border-color)'
                    }}>
                        <h3 style={{ marginTop: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', textTransform: 'uppercase' }}>Otros Medios de Pago</h3>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
                            <span>Tarjetas / Transferencias / MP</span>
                            <span style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>${sessionStats.digitalSales.toFixed(2)}</span>
                        </div>
                    </div>
                </div>

                <button
                    onClick={handleCloseRegister}
                    style={{
                        background: '#ef4444',
                        color: '#fff',
                        border: 'none',
                        padding: '1rem 2rem',
                        fontSize: '1.2rem',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        width: '100%',
                        fontWeight: 'bold'
                    }}
                >
                    Confirmar y Cerrar Caja
                </button>
            </div>
        );
    }

    // STATE 2: Register Open (Dashboard)
    return (
        <div style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ margin: 0 }}>Caja Registradora</h1>
                    <p style={{ color: 'var(--accent-primary)', marginTop: '0.5rem' }}>
                        ● Abierta desde {format(new Date(cashSession.startTime), "HH:mm")}
                    </p>
                </div>
                <button
                    onClick={() => setIsClosing(true)}
                    style={{
                        background: 'var(--bg-secondary)',
                        border: '1px solid var(--border-color)',
                        color: 'var(--text-primary)',
                        padding: '0.75rem 1.5rem',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: '500'
                    }}
                >
                    Realizar Cierre
                </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {/* Cash Card */}
                <div style={{
                    background: 'var(--bg-secondary)',
                    padding: '1.5rem',
                    borderRadius: '12px',
                    border: '1px solid var(--border-color)',
                    position: 'relative',
                    overflow: 'hidden'
                }}>
                    <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: 'var(--accent-primary)' }}></div>
                    <h3 style={{ marginTop: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', textTransform: 'uppercase' }}>Efectivo en Caja (Estimado)</h3>
                    <p style={{ fontSize: '3rem', fontWeight: 'bold', margin: '1rem 0', color: 'var(--text-primary)' }}>
                        ${sessionStats.expectedCash.toFixed(2)}
                    </p>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        Base: ${cashSession.initialCash.toFixed(2)} + Ventas: ${sessionStats.cashSales.toFixed(2)}
                    </div>
                </div>

                {/* Digital Card */}
                <div style={{
                    background: 'var(--bg-secondary)',
                    padding: '1.5rem',
                    borderRadius: '12px',
                    border: '1px solid var(--border-color)'
                }}>
                    <h3 style={{ marginTop: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', textTransform: 'uppercase' }}>Digital (Bancos/MP)</h3>
                    <p style={{ fontSize: '3rem', fontWeight: 'bold', margin: '1rem 0', color: 'var(--text-primary)' }}>
                        ${sessionStats.digitalSales.toFixed(2)}
                    </p>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        Acumulado en cuentas bancarias
                    </div>
                </div>
            </div>
        </div>
    );
}

export default CashRegister;
