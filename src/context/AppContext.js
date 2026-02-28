// Global state management using React Context
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getProducts, saveProducts, getShopName, saveShopName } from '../services/storage';
import { generateToken, formatToken } from '../services/tokenService';
import { getCurrentDateTime } from '../services/billService';

const AppContext = createContext();

export const useApp = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useApp must be used within AppProvider');
    }
    return context;
};

export const AppProvider = ({ children }) => {
    // Shop data
    const [shopName, setShopNameState] = useState('My Sweet Shop');
    const [products, setProductsState] = useState([]);

    // Current bill
    const [billItems, setBillItems] = useState([]);

    // Loading state
    const [isLoading, setIsLoading] = useState(true);

    // Load initial data
    useEffect(() => {
        const loadData = async () => {
            try {
                const [savedProducts, savedShopName] = await Promise.all([
                    getProducts(),
                    getShopName(),
                ]);
                setProductsState(savedProducts);
                setShopNameState(savedShopName);
            } catch (error) {
                console.error('Error loading data:', error);
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, []);

    // Update shop name
    const updateShopName = useCallback(async (name) => {
        setShopNameState(name);
        await saveShopName(name);
    }, []);

    // Update products
    const updateProducts = useCallback(async (newProducts) => {
        setProductsState(newProducts);
        await saveProducts(newProducts);
    }, []);

    // Add product
    const addProduct = useCallback(async (product) => {
        const newProduct = {
            ...product,
            id: Date.now().toString(),
        };
        const newProducts = [...products, newProduct];
        await updateProducts(newProducts);
        return newProduct;
    }, [products, updateProducts]);

    // Edit product
    const editProduct = useCallback(async (productId, updates) => {
        const newProducts = products.map(p =>
            p.id === productId ? { ...p, ...updates } : p
        );
        await updateProducts(newProducts);
    }, [products, updateProducts]);

    // Delete product
    const deleteProduct = useCallback(async (productId) => {
        const newProducts = products.filter(p => p.id !== productId);
        await updateProducts(newProducts);
    }, [products, updateProducts]);

    // Add item to bill (from product or custom)
    const addToBill = useCallback((item) => {
        setBillItems(prev => {
            // Check if item already exists (by id for products, or by name for custom)
            const existingIndex = prev.findIndex(i =>
                item.id ? i.id === item.id : i.name === item.name && i.price === item.price
            );

            if (existingIndex >= 0) {
                // Increase quantity
                const updated = [...prev];
                updated[existingIndex] = {
                    ...updated[existingIndex],
                    quantity: updated[existingIndex].quantity + (item.quantity || 1),
                };
                return updated;
            }

            // Add new item
            return [...prev, {
                ...item,
                quantity: item.quantity || 1,
                billItemId: Date.now().toString(),
            }];
        });
    }, []);

    // Update item quantity
    const updateItemQuantity = useCallback((billItemId, newQuantity) => {
        if (newQuantity <= 0) {
            removeFromBill(billItemId);
            return;
        }

        setBillItems(prev =>
            prev.map(item =>
                item.billItemId === billItemId
                    ? { ...item, quantity: newQuantity }
                    : item
            )
        );
    }, []);

    // Remove item from bill
    const removeFromBill = useCallback((billItemId) => {
        setBillItems(prev => prev.filter(item => item.billItemId !== billItemId));
    }, []);

    // Clear bill
    const clearBill = useCallback(() => {
        setBillItems([]);
    }, []);

    // Calculate total
    const getTotal = useCallback(() => {
        return billItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    }, [billItems]);

    // Generate bill data
    const generateBillData = useCallback(async () => {
        const token = await generateToken();
        const { date, time } = getCurrentDateTime();

        return {
            shopName,
            token,
            items: billItems,
            total: getTotal(),
            date,
            time,
        };
    }, [shopName, billItems, getTotal]);

    const value = {
        // Shop data
        shopName,
        updateShopName,
        products,
        addProduct,
        editProduct,
        deleteProduct,

        // Bill management
        billItems,
        addToBill,
        updateItemQuantity,
        removeFromBill,
        clearBill,
        getTotal,
        generateBillData,

        // State
        isLoading,
    };

    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    );
};

export default AppContext;
