import React, { useState, useEffect, useRef } from 'react';

function ProductSearch({ onSearch, products }) {
    const [query, setQuery] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const wrapperRef = useRef(null);

    useEffect(() => {
        function handleClickOutside(event) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setShowSuggestions(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [wrapperRef]);

    const handleInputChange = (e) => {
        const value = e.target.value;
        setQuery(value);

        if (value.length > 0) {
            const filtered = products.filter(p =>
                p.name.toLowerCase().includes(value.toLowerCase()) ||
                p.id.toString().includes(value)
            );
            setSuggestions(filtered);
            setShowSuggestions(true);
        } else {
            setSuggestions([]);
            setShowSuggestions(false);
        }
    };

    const handleSelect = (product) => {
        onSearch(product); // Pass the full product object directly
        setQuery('');
        setSuggestions([]);
        setShowSuggestions(false);
    };

    return (
        <div ref={wrapperRef} style={{ marginBottom: '1rem', position: 'relative' }}>
            <input
                type="text"
                value={query}
                placeholder="Buscar producto (Código o Nombre)..."
                onChange={handleInputChange}
                onFocus={() => query.length > 0 && setShowSuggestions(true)}
                style={{
                    width: '100%',
                    padding: '1rem',
                    fontSize: '1.2rem',
                    backgroundColor: 'var(--bg-secondary)',
                    border: '2px solid var(--border-color)',
                    borderRadius: '8px',
                    color: 'var(--text-primary)',
                    outline: 'none',
                }}
            />

            {showSuggestions && suggestions.length > 0 && (
                <ul style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '0 0 8px 8px',
                    listStyle: 'none',
                    padding: 0,
                    margin: 0,
                    zIndex: 10,
                    maxHeight: '200px',
                    overflowY: 'auto',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.5)'
                }}>
                    {suggestions.map(product => (
                        <li
                            key={product.id}
                            onClick={() => handleSelect(product)}
                            style={{
                                padding: '1rem',
                                borderBottom: '1px solid var(--border-color)',
                                cursor: 'pointer',
                                display: 'flex',
                                justifyContent: 'space-between',
                                color: 'var(--text-primary)'
                            }}
                            onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'}
                            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                        >
                            <span>{product.name}</span>
                            <span style={{ color: 'var(--accent-primary)', fontWeight: 'bold' }}>${product.price}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default ProductSearch;
