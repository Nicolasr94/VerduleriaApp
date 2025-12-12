import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Sales from './pages/Sales';
import Inventory from './pages/Inventory';
import SalesHistory from './pages/SalesHistory';
import Waste from './pages/Waste';
import Dashboard from './pages/Dashboard';
import { ProductProvider } from './context/ProductContext';

import CashRegister from './pages/CashRegister';
import Reports from './pages/Reports';

function App() {
    const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    const closeSidebar = () => {
        setIsSidebarOpen(false);
    };

    return (
        <ProductProvider>
            <Router>
                <div className="app-container">
                    {/* Mobile Menu Button */}
                    <button className="mobile-menu-btn" onClick={toggleSidebar}>
                        {isSidebarOpen ? '✕' : '☰'}
                    </button>

                    {/* Overlay for mobile */}
                    <div
                        className={`sidebar-overlay ${isSidebarOpen ? 'open' : ''}`}
                        onClick={closeSidebar}
                    />

                    {/* Sidebar */}
                    <nav className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
                        <h2 style={{ color: 'var(--accent-primary)', marginBottom: '2rem' }}>Verdulería</h2>
                        <ul style={{ listStyle: 'none', padding: 0 }}>
                            <li style={{ marginBottom: '0.5rem' }}>
                                <Link to="/" onClick={closeSidebar} style={{ color: 'var(--text-primary)', textDecoration: 'none', display: 'block', padding: '0.75rem', borderRadius: '6px' }}>
                                    Dashboard
                                </Link>
                            </li>
                            <li style={{ marginBottom: '0.5rem' }}>
                                <Link to="/sales" onClick={closeSidebar} style={{ color: 'var(--text-primary)', textDecoration: 'none', display: 'block', padding: '0.75rem', borderRadius: '6px' }}>
                                    Nueva Venta
                                </Link>
                            </li>
                            <li style={{ marginBottom: '0.5rem' }}>
                                <Link to="/inventory" onClick={closeSidebar} style={{ color: 'var(--text-primary)', textDecoration: 'none', display: 'block', padding: '0.75rem', borderRadius: '6px' }}>
                                    Inventario
                                </Link>
                            </li>
                            <li style={{ marginBottom: '0.5rem' }}>
                                <Link to="/history" onClick={closeSidebar} style={{ color: 'var(--text-primary)', textDecoration: 'none', display: 'block', padding: '0.75rem', borderRadius: '6px' }}>
                                    Historial
                                </Link>
                            </li>
                            <li style={{ marginBottom: '0.5rem' }}>
                                <Link to="/reports" onClick={closeSidebar} style={{ color: 'var(--text-primary)', textDecoration: 'none', display: 'block', padding: '0.75rem', borderRadius: '6px' }}>
                                    Reportes
                                </Link>
                            </li>
                            <li style={{ marginBottom: '0.5rem' }}>
                                <Link to="/waste" onClick={closeSidebar} style={{ color: 'var(--text-primary)', textDecoration: 'none', display: 'block', padding: '0.75rem', borderRadius: '6px' }}>
                                    Mermas
                                </Link>
                            </li>
                            <li style={{ marginBottom: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem' }}>
                                <Link to="/cash-register" onClick={closeSidebar} style={{ color: 'var(--accent-primary)', textDecoration: 'none', display: 'block', padding: '0.75rem', borderRadius: '6px', fontWeight: 'bold' }}>
                                    Caja Registradora
                                </Link>
                            </li>
                        </ul>
                    </nav>

                    {/* Main Content */}
                    <main className="main-content">
                        <Routes>
                            <Route path="/" element={<Dashboard />} />
                            <Route path="/sales" element={<Sales />} />
                            <Route path="/inventory" element={<Inventory />} />
                            <Route path="/history" element={<SalesHistory />} />
                            <Route path="/reports" element={<Reports />} />
                            <Route path="/waste" element={<Waste />} />
                            <Route path="/cash-register" element={<CashRegister />} />
                        </Routes>
                    </main>
                </div>
            </Router>
        </ProductProvider>
    );
}

export default App;
