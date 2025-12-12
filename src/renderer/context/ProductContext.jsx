import React, { createContext, useState, useContext } from 'react';

const ProductContext = createContext();

const INITIAL_PRODUCTS = [
    { id: 1, name: 'Manzana Roja', category: 'Frutas', unit: 'kg', cost: 800, price: 1500, stock: 50, minStock: 10 },
    { id: 2, name: 'Banana Ecuador', category: 'Frutas', unit: 'kg', cost: 600, price: 1200, stock: 120, minStock: 20 },
    { id: 3, name: 'Pera Williams', category: 'Frutas', unit: 'kg', cost: 900, price: 1800, stock: 30, minStock: 10 },
    { id: 4, name: 'Tomate Perita', category: 'Verduras', unit: 'kg', cost: 1000, price: 2000, stock: 15, minStock: 15 },
    { id: 5, name: 'Lechuga Criolla', category: 'Verduras', unit: 'kg', cost: 300, price: 800, stock: 25, minStock: 10 },
];

export function ProductProvider({ children }) {
    // Load initial state from localStorage if available
    const [products, setProducts] = useState(() => {
        const saved = localStorage.getItem('products');
        return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
    });

    const [salesHistory, setSalesHistory] = useState(() => {
        const saved = localStorage.getItem('salesHistory');
        return saved ? JSON.parse(saved) : [];
    });

    const [wasteHistory, setWasteHistory] = useState(() => {
        const saved = localStorage.getItem('wasteHistory');
        return saved ? JSON.parse(saved) : [];
    });

    const [cashSession, setCashSession] = useState(() => {
        const saved = localStorage.getItem('cashSession');
        return saved ? JSON.parse(saved) : { isOpen: false, startTime: null, initialCash: 0 };
    });

    const [registerHistory, setRegisterHistory] = useState(() => {
        const saved = localStorage.getItem('registerHistory');
        return saved ? JSON.parse(saved) : [];
    });

    // Save to localStorage whenever state changes
    React.useEffect(() => {
        localStorage.setItem('products', JSON.stringify(products));
    }, [products]);

    React.useEffect(() => {
        localStorage.setItem('salesHistory', JSON.stringify(salesHistory));
    }, [salesHistory]);

    React.useEffect(() => {
        localStorage.setItem('wasteHistory', JSON.stringify(wasteHistory));
    }, [wasteHistory]);

    React.useEffect(() => {
        localStorage.setItem('cashSession', JSON.stringify(cashSession));
    }, [cashSession]);

    React.useEffect(() => {
        localStorage.setItem('registerHistory', JSON.stringify(registerHistory));
    }, [registerHistory]);

    const addProduct = (product) => {
        const newId = Math.max(...products.map(p => p.id), 0) + 1;
        setProducts(prev => [...prev, { ...product, id: newId }]);
    };

    const updateProduct = (updatedProduct) => {
        setProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
    };

    const deleteProduct = (id) => {
        setProducts(prev => prev.filter(p => p.id !== id));
    };

    const updateStock = (itemsSold) => {
        setProducts(prev => prev.map(product => {
            const soldItem = itemsSold.find(item => item.id === product.id);
            if (soldItem) {
                return { ...product, stock: product.stock - soldItem.quantity };
            }
            return product;
        }));
    };

    const recordSale = (items, total, paymentMethod) => {
        const sale = {
            id: Date.now(),
            date: new Date().toISOString(),
            items,
            total,
            paymentMethod
        };
        setSalesHistory(prev => [sale, ...prev]);
        updateStock(items);
    };

    const recordWaste = (productId, quantity, reason) => {
        const product = products.find(p => p.id === productId);
        if (!product) return;

        const wasteRecord = {
            id: Date.now(),
            date: new Date().toISOString(),
            productId,
            productName: product.name,
            quantity: parseFloat(quantity),
            unit: product.unit || 'kg',
            cost: product.cost, // Store cost to calculate loss value later
            reason
        };

        setWasteHistory(prev => [wasteRecord, ...prev]);

        // Deduct from stock
        setProducts(prev => prev.map(p => {
            if (p.id === productId) {
                return { ...p, stock: p.stock - parseFloat(quantity) };
            }
            return p;
        }));
    };

    const openRegister = (initialCash) => {
        setCashSession({
            isOpen: true,
            startTime: new Date().toISOString(),
            initialCash: parseFloat(initialCash)
        });
    };

    const closeRegister = (finalStats) => {
        if (finalStats) {
            const closureRecord = {
                id: Date.now(),
                closedAt: new Date().toISOString(),
                openedAt: cashSession.startTime,
                initialCash: cashSession.initialCash,
                ...finalStats
            };
            setRegisterHistory(prev => [closureRecord, ...prev]);
        }

        setCashSession({
            isOpen: false,
            startTime: null,
            initialCash: 0
        });
    };

    return (
        <ProductContext.Provider value={{
            products,
            salesHistory,
            wasteHistory,
            cashSession,
            registerHistory,
            addProduct,
            updateProduct,
            deleteProduct,
            updateStock,
            recordSale,
            recordWaste,
            openRegister,
            closeRegister
        }}>
            {children}
        </ProductContext.Provider>
    );
}

export function useProducts() {
    return useContext(ProductContext);
}
