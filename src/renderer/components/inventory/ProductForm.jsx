import React, { useState, useEffect } from 'react';

function ProductForm({ isOpen, onClose, onSave, initialData }) {
    const [formData, setFormData] = useState({
        name: '',
        category: 'Verduras',
        unit: 'kg',
        cost: '',
        price: '',
        stock: '',
        minStock: 10
    });

    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                setFormData({ ...initialData, unit: initialData.unit || 'kg', minStock: initialData.minStock || 10 });
            } else {
                setFormData({
                    name: '',
                    category: 'Verduras',
                    unit: 'kg',
                    cost: '',
                    price: '',
                    stock: '',
                    minStock: 10
                });
            }
        }
    }, [isOpen, initialData]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({
            ...formData,
            cost: parseFloat(formData.cost),
            price: parseFloat(formData.price),
            stock: parseFloat(formData.stock),
            minStock: parseFloat(formData.minStock)
        });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const inputStyle = {
        width: '100%',
        padding: '0.75rem',
        marginTop: '0.5rem',
        marginBottom: '1rem',
        backgroundColor: 'var(--bg-primary)',
        border: '1px solid var(--border-color)',
        borderRadius: '6px',
        color: 'var(--text-primary)',
        fontSize: '1rem'
    };

    const labelStyle = {
        color: 'var(--text-secondary)',
        fontSize: '0.9rem'
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            backdropFilter: 'blur(5px)'
        }}>
            <div style={{
                backgroundColor: 'var(--bg-secondary)',
                width: '500px',
                borderRadius: '12px',
                border: '1px solid var(--border-color)',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
            }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 style={{ margin: 0 }}>{initialData ? 'Editar Producto' : 'Nuevo Producto'}</h2>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', fontSize: '1.5rem', cursor: 'pointer' }}>✕</button>
                </div>

                <form onSubmit={handleSubmit} style={{ padding: '1.5rem' }}>
                    <div>
                        <label style={labelStyle}>Nombre del Producto</label>
                        <input
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            style={inputStyle}
                            required
                            autoFocus
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={labelStyle}>Categoría</label>
                            <select
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                style={inputStyle}
                            >
                                <option value="Verduras">Verduras</option>
                                <option value="Frutas">Frutas</option>
                                <option value="Almacén">Almacén</option>
                                <option value="Otros">Otros</option>
                            </select>
                        </div>
                        <div>
                            <label style={labelStyle}>Unidad</label>
                            <select
                                name="unit"
                                value={formData.unit}
                                onChange={handleChange}
                                style={inputStyle}
                            >
                                <option value="kg">Kilogramo (kg)</option>
                                <option value="un">Unidad (un)</option>
                            </select>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={labelStyle}>Costo ($)</label>
                            <input
                                type="number"
                                name="cost"
                                value={formData.cost}
                                onChange={(e) => {
                                    const newCost = parseFloat(e.target.value);
                                    const currentMargin = parseFloat(formData.margin || 0);
                                    let newPrice = formData.price;

                                    if (!isNaN(newCost) && !isNaN(currentMargin)) {
                                        newPrice = (newCost * (1 + currentMargin / 100)).toFixed(2);
                                    }

                                    setFormData(prev => ({
                                        ...prev,
                                        cost: e.target.value,
                                        price: newPrice
                                    }));
                                }}
                                style={inputStyle}
                                min="0"
                                step="0.01"
                                required
                            />
                        </div>
                        <div>
                            <label style={labelStyle}>Margen (%)</label>
                            <input
                                type="number"
                                name="margin"
                                value={formData.margin || ''}
                                onChange={(e) => {
                                    const newMargin = parseFloat(e.target.value);
                                    const currentCost = parseFloat(formData.cost);

                                    if (!isNaN(newMargin) && !isNaN(currentCost)) {
                                        const newPrice = (currentCost * (1 + newMargin / 100)).toFixed(2);
                                        setFormData(prev => ({ ...prev, margin: e.target.value, price: newPrice }));
                                    } else {
                                        setFormData(prev => ({ ...prev, margin: e.target.value }));
                                    }
                                }}
                                style={inputStyle}
                                placeholder="Ej: 30"
                            />
                        </div>
                        <div>
                            <label style={labelStyle}>Precio Venta ($)</label>
                            <input
                                type="number"
                                name="price"
                                value={formData.price}
                                onChange={(e) => {
                                    const newPrice = parseFloat(e.target.value);
                                    const currentCost = parseFloat(formData.cost);
                                    let newMargin = formData.margin;

                                    if (!isNaN(newPrice) && !isNaN(currentCost) && currentCost > 0) {
                                        newMargin = ((newPrice - currentCost) / currentCost * 100).toFixed(1);
                                    }

                                    setFormData(prev => ({
                                        ...prev,
                                        price: e.target.value,
                                        margin: newMargin
                                    }));
                                }}
                                style={inputStyle}
                                min="0"
                                step="0.01"
                                required
                            />
                        </div>
                    </div>

                    {/* Promotion Suggestions */}
                    {(formData.stock && formData.minStock && parseFloat(formData.stock) > parseFloat(formData.minStock) * 3) && (
                        <div style={{
                            marginBottom: '1rem',
                            padding: '0.75rem',
                            background: 'rgba(245, 158, 11, 0.1)',
                            border: '1px solid #f59e0b',
                            borderRadius: '6px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#d97706', fontSize: '0.9rem' }}>
                                <span>💡</span>
                                <span><strong>Exceso de Stock:</strong> Se sugiere oferta del 15% OFF</span>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    const currentPrice = parseFloat(formData.price);
                                    if (!isNaN(currentPrice)) {
                                        const newPrice = (currentPrice * 0.85).toFixed(2);
                                        // Recalculate margin
                                        const currentCost = parseFloat(formData.cost);
                                        let newMargin = formData.margin;
                                        if (!isNaN(currentCost) && currentCost > 0) {
                                            newMargin = ((newPrice - currentCost) / currentCost * 100).toFixed(1);
                                        }
                                        setFormData(prev => ({ ...prev, price: newPrice, margin: newMargin }));
                                    }
                                }}
                                style={{
                                    background: '#f59e0b',
                                    color: 'white',
                                    border: 'none',
                                    padding: '0.25rem 0.75rem',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    fontSize: '0.8rem',
                                    fontWeight: 'bold'
                                }}
                            >
                                Aplicar
                            </button>
                        </div>
                    )}

                    {(formData.margin && parseFloat(formData.margin) > 50) && (
                        <div style={{
                            marginBottom: '1rem',
                            padding: '0.75rem',
                            background: 'rgba(16, 185, 129, 0.1)',
                            border: '1px solid var(--accent-primary)',
                            borderRadius: '6px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-primary)', fontSize: '0.9rem' }}>
                                <span>🚀</span>
                                <span><strong>Alto Margen:</strong> Podrías ofrecer un 2x1 o descuento agresivo.</span>
                            </div>
                        </div>
                    )}

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={labelStyle}>Stock Inicial</label>
                            <input
                                type="number"
                                name="stock"
                                value={formData.stock}
                                onChange={handleChange}
                                style={inputStyle}
                                min="0"
                                step="0.1"
                                required
                            />
                        </div>
                        <div>
                            <label style={labelStyle}>Stock Mínimo (Alerta)</label>
                            <input
                                type="number"
                                name="minStock"
                                value={formData.minStock}
                                onChange={handleChange}
                                style={inputStyle}
                                min="0"
                                step="0.1"
                                required
                            />
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                        <button
                            type="button"
                            onClick={onClose}
                            style={{
                                padding: '0.75rem 1.5rem',
                                borderRadius: '6px',
                                border: '1px solid var(--border-color)',
                                background: 'transparent',
                                color: 'var(--text-primary)',
                                cursor: 'pointer'
                            }}
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            style={{
                                padding: '0.75rem 1.5rem',
                                borderRadius: '6px',
                                border: 'none',
                                background: 'var(--accent-primary)',
                                color: '#fff',
                                fontWeight: 'bold',
                                cursor: 'pointer'
                            }}
                        >
                            Guardar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default ProductForm;
