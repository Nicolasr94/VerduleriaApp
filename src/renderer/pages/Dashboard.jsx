import React from 'react';
import { useProducts } from '../context/ProductContext';
import { Link } from 'react-router-dom';

import AnalyticsSection from '../components/AnalyticsSection';

function Dashboard() {
    const { products, salesHistory, wasteHistory } = useProducts();

    // Calculate stats
    const totalProducts = products.length;

    // Filter sales for today
    const today = new Date().toLocaleDateString();
    const todaySales = salesHistory ? salesHistory.filter(sale => new Date(sale.date).toLocaleDateString() === today) : [];
    const todayRevenue = todaySales.reduce((sum, sale) => sum + sale.total, 0);
    const totalSalesCount = todaySales.length;

    return (
        <div style={{ padding: '2rem' }}>
            <h1 style={{ marginTop: 0 }}>Panel de Control</h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Resumen del día {today}</p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                {/* Card 1: Ventas Hoy */}
                <div style={{
                    background: 'var(--bg-secondary)',
                    padding: '1.5rem',
                    borderRadius: '12px',
                    border: '1px solid var(--border-color)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between'
                }}>
                    <div>
                        <h3 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-secondary)', fontSize: '0.9rem', textTransform: 'uppercase' }}>Ventas Hoy</h3>
                        <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: 0, color: 'var(--accent-primary)' }}>
                            ${todayRevenue.toFixed(2)}
                        </p>
                    </div>
                    <div style={{ marginTop: '1rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        {totalSalesCount} operaciones realizadas
                    </div>
                </div>

                {/* Card 2: Productos */}
                <div style={{
                    background: 'var(--bg-secondary)',
                    padding: '1.5rem',
                    borderRadius: '12px',
                    border: '1px solid var(--border-color)'
                }}>
                    <h3 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-secondary)', fontSize: '0.9rem', textTransform: 'uppercase' }}>Productos Activos</h3>
                    <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: 0 }}>{totalProducts}</p>
                    <div style={{ marginTop: '1rem' }}>
                        <Link to="/inventory" style={{ color: 'var(--accent-primary)', textDecoration: 'none', fontSize: '0.9rem' }}>
                            Ver Inventario →
                        </Link>
                    </div>
                </div>

                {/* Card 3: Vencidos */}
                <div style={{
                    background: 'var(--bg-secondary)',
                    padding: '1.5rem',
                    borderRadius: '12px',
                    border: '1px solid var(--border-color)'
                }}>
                    <h3 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-secondary)', fontSize: '0.9rem', textTransform: 'uppercase' }}>Productos Vencidos</h3>
                    <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: 0 }}>{wasteHistory.length}</p>
                    <div style={{ marginTop: '1rem' }}>
                        <Link to="/waste" style={{ color: 'var(--accent-primary)', textDecoration: 'none', fontSize: '0.9rem' }}>
                            Ver Vencidos →
                        </Link>
                    </div>
                </div>

                {/* Card 3: Acciones Rápidas */}
                <div style={{
                    background: 'var(--bg-secondary)',
                    padding: '1.5rem',
                    borderRadius: '12px',
                    border: '1px solid var(--border-color)'
                }}>
                    <h3 style={{ margin: '0 0 1rem 0', color: 'var(--text-secondary)', fontSize: '0.9rem', textTransform: 'uppercase' }}>Accesos Rápidos</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <Link to="/sales" style={{
                            padding: '0.75rem',
                            background: 'var(--accent-primary)',
                            color: '#fff',
                            textDecoration: 'none',
                            borderRadius: '6px',
                            textAlign: 'center',
                            fontWeight: 'bold'
                        }}>
                            Nueva Venta
                        </Link>
                        <Link to="/inventory" style={{
                            padding: '0.75rem',
                            background: 'rgba(255,255,255,0.05)',
                            color: 'var(--text-primary)',
                            textDecoration: 'none',
                            borderRadius: '6px',
                            textAlign: 'center'
                        }}>
                            Gestionar Productos
                        </Link>
                    </div>
                </div>

                {/* Card 4: Alertas de Stock */}
                {products.filter(p => p.stock <= (p.minStock || 10)).length > 0 && (
                    <div style={{
                        background: 'rgba(239, 68, 68, 0.1)',
                        padding: '1.5rem',
                        borderRadius: '12px',
                        border: '1px solid #ef4444',
                        gridColumn: '1 / -1' // Make it full width if possible, or just let it flow
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h3 style={{ margin: 0, color: '#ef4444', fontSize: '1rem', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                ⚠️ Alerta de Stock Bajo
                            </h3>
                            <Link to="/inventory" style={{ color: '#ef4444', fontSize: '0.9rem' }}>Ver Todo →</Link>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
                            {products
                                .filter(p => p.stock <= (p.minStock || 10))
                                .slice(0, 4) // Show top 4
                                .map(p => (
                                    <div key={p.id} style={{ background: 'var(--bg-primary)', padding: '0.75rem', borderRadius: '6px', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
                                        <div style={{ fontWeight: 'bold', marginBottom: '0.25rem' }}>{p.name}</div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                                            <span style={{ color: 'var(--text-secondary)' }}>Stock:</span>
                                            <span style={{ color: '#ef4444', fontWeight: 'bold' }}>{Number(p.stock).toFixed(2)} {p.unit}</span>
                                        </div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                                            Mínimo: {p.minStock || 10}
                                        </div>
                                    </div>
                                ))
                            }
                        </div>
                    </div>
                )}
            </div>

            {/* Analytics Section */}
            <AnalyticsSection />
        </div>
    );
}

export default Dashboard;
