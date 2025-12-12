import React, { useState, useEffect } from 'react';
import ProductSearch from '../components/sales/ProductSearch';
import CartList from '../components/sales/CartList';
import PaymentPanel from '../components/sales/PaymentPanel';
import PaymentModal from '../components/sales/PaymentModal';
import { useProducts } from '../context/ProductContext';
import ScaleService from '../services/ScaleService';

function Sales() {
    const { products, recordSale } = useProducts();
    const [cartItems, setCartItems] = useState([]);
    const [total, setTotal] = useState(0);
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

    // Scale State
    const [scaleWeight, setScaleWeight] = useState(0);
    const [isScaleConnected, setIsScaleConnected] = useState(false);
    const [availablePorts, setAvailablePorts] = useState([]);
    const [showScaleConfig, setShowScaleConfig] = useState(false);

    useEffect(() => {
        const newTotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        setTotal(newTotal);
    }, [cartItems]);

    // Scale Subscription
    useEffect(() => {
        const unsubscribe = ScaleService.subscribe((status) => {
            setIsScaleConnected(status.isConnected);
            setScaleWeight(status.weight);
        });

        // Load ports on mount
        loadPorts();

        return () => {
            unsubscribe();
            // Optional: Disconnect on unmount? Better to keep it alive for navigation.
        };
    }, []);

    const loadPorts = async () => {
        const ports = await ScaleService.listPorts();
        setAvailablePorts(ports);
    };

    const handleConnectScale = (path) => {
        ScaleService.connect(path);
        setShowScaleConfig(false);
    };

    const handleSearch = (productOrQuery) => {
        if (!productOrQuery) return;

        // If it's an object (selected from autocomplete), add directly
        if (typeof productOrQuery === 'object') {
            addToCart(productOrQuery);
            return;
        }

        // Fallback for direct text entry (e.g. barcode scanner hitting enter)
        // Find product by exact name match or ID
        const product = products.find(p =>
            p.name.toLowerCase() === productOrQuery.toLowerCase() ||
            p.id.toString() === productOrQuery
        );

        if (product) {
            addToCart(product);
        } else {
            console.log("Product not found");
        }
    };

    const addToCart = (product) => {
        // Determine quantity: if scale is connected and product is by weight, use scale weight
        let quantity = 1;
        if (isScaleConnected && product.unit === 'kg' && scaleWeight > 0) {
            quantity = scaleWeight;
        }

        setCartItems(prev => {
            const existing = prev.find(p => p.id === product.id);
            if (existing) {
                // If adding same item, maybe we want to REPLACE quantity with new weight if it's weighted?
                // Or just add? For now, let's replace if it's weighted and we have a scale value.
                if (isScaleConnected && product.unit === 'kg' && scaleWeight > 0) {
                    return prev.map(p => p.id === product.id ? { ...p, quantity: scaleWeight } : p);
                }
                return prev.map(p => p.id === product.id ? { ...p, quantity: p.quantity + 1 } : p);
            }
            return [...prev, { ...product, quantity }];
        });
    };

    const handleRemoveItem = (id) => {
        setCartItems(prev => prev.filter(item => item.id !== id));
    };

    const handleUpdateQuantity = (id, quantity) => {
        if (quantity <= 0) return;
        setCartItems(prev => prev.map(item => item.id === id ? { ...item, quantity } : item));
    };

    const handleChargeClick = () => {
        if (total > 0) {
            setIsPaymentModalOpen(true);
        }
    };

    const handleConfirmPayment = (paymentDetails) => {
        console.log("Pago confirmado:", paymentDetails);

        // Record sale and update stock
        recordSale(cartItems, total, paymentDetails.method);

        let message = `¡Venta Exitosa!\nMétodo: ${paymentDetails.method.toUpperCase()}`;
        if (paymentDetails.method === 'efectivo') {
            message += `\nAbonó: $${paymentDetails.amountTendered.toFixed(2)}\nVuelto: $${paymentDetails.change.toFixed(2)}`;
        }

        alert(message);
        setCartItems([]);
        setIsPaymentModalOpen(false);
    };

    return (
        <div style={{ display: 'flex', height: '100%', padding: '1rem', gap: '1rem' }}>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h1 style={{ margin: 0 }}>Nueva Venta</h1>

                    {/* Scale Controls */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        {isScaleConnected && (
                            <div style={{
                                background: 'var(--bg-secondary)',
                                padding: '0.5rem 1rem',
                                borderRadius: '8px',
                                border: '1px solid var(--accent-primary)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem'
                            }}>
                                <span style={{ fontSize: '1.2rem' }}>⚖️</span>
                                <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--accent-primary)' }}>
                                    {scaleWeight.toFixed(3)} kg
                                </span>
                            </div>
                        )}

                        <div style={{ position: 'relative' }}>
                            <button
                                onClick={() => setShowScaleConfig(!showScaleConfig)}
                                style={{
                                    padding: '0.5rem',
                                    background: isScaleConnected ? 'rgba(16, 185, 129, 0.1)' : 'var(--bg-secondary)',
                                    color: isScaleConnected ? 'var(--accent-primary)' : 'var(--text-secondary)',
                                    border: `1px solid ${isScaleConnected ? 'var(--accent-primary)' : 'var(--border-color)'}`,
                                    borderRadius: '6px',
                                    cursor: 'pointer'
                                }}
                                title="Configurar Balanza"
                            >
                                {isScaleConnected ? '🔌 Conectado' : '🔌 Conectar Balanza'}
                            </button>

                            {showScaleConfig && (
                                <div style={{
                                    position: 'absolute',
                                    top: '100%',
                                    right: 0,
                                    marginTop: '0.5rem',
                                    background: 'var(--bg-secondary)',
                                    border: '1px solid var(--border-color)',
                                    borderRadius: '8px',
                                    padding: '1rem',
                                    zIndex: 100,
                                    minWidth: '200px',
                                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.5)'
                                }}>
                                    <h4 style={{ margin: '0 0 0.5rem 0' }}>Puertos Disponibles</h4>
                                    {availablePorts.length === 0 ? (
                                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>No se encontraron puertos.</p>
                                    ) : (
                                        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                                            {availablePorts.map(port => (
                                                <li key={port.path} style={{ marginBottom: '0.5rem' }}>
                                                    <button
                                                        onClick={() => handleConnectScale(port.path)}
                                                        style={{
                                                            width: '100%',
                                                            padding: '0.5rem',
                                                            textAlign: 'left',
                                                            background: 'var(--bg-primary)',
                                                            border: '1px solid var(--border-color)',
                                                            borderRadius: '4px',
                                                            color: 'var(--text-primary)',
                                                            cursor: 'pointer'
                                                        }}
                                                    >
                                                        {port.path}
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                    <button
                                        onClick={loadPorts}
                                        style={{ marginTop: '0.5rem', width: '100%', padding: '0.25rem', fontSize: '0.8rem', cursor: 'pointer' }}
                                    >
                                        ↻ Refrescar
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Quick Add Buttons for Top Products (Optional, using first 5 from context) */}
                <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {products.slice(0, 5).map(p => (
                        <button
                            key={p.id}
                            onClick={() => addToCart(p)}
                            style={{ padding: '0.5rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', borderRadius: '4px', cursor: 'pointer' }}
                        >
                            + {p.name}
                        </button>
                    ))}
                </div>

                <ProductSearch onSearch={handleSearch} products={products} />
                <CartList
                    items={cartItems}
                    onRemoveItem={handleRemoveItem}
                    onUpdateQuantity={handleUpdateQuantity}
                />
            </div>

            <PaymentPanel total={total} onCharge={handleChargeClick} />

            <PaymentModal
                isOpen={isPaymentModalOpen}
                total={total}
                onClose={() => setIsPaymentModalOpen(false)}
                onConfirm={handleConfirmPayment}
            />
        </div>
    );
}

export default Sales;
