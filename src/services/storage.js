// AsyncStorage wrapper for offline data persistence
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
    SHOP_NAME: '@bill_app_shop_name',
    PRODUCTS: '@bill_app_products',
    TOKEN_DATA: '@bill_app_token_data',
    BILLS_HISTORY: '@bill_app_bills_history',
};

// Default products for first-time users
const DEFAULT_PRODUCTS = [
    { id: '1', name: 'Samosa', price: 15, icon: 'samosa' },
    { id: '2', name: 'Jalebi', price: 40, icon: 'jalebi' },
    { id: '3', name: 'Kachori', price: 20, icon: 'kachori' },
    { id: '4', name: 'Laddu', price: 30, icon: 'laddu' },
    { id: '5', name: 'Chai', price: 15, icon: 'tea' },
    { id: '6', name: 'Samosa Plate', price: 50, icon: 'samosa' },
];

// Shop Name
export const saveShopName = async (name) => {
    try {
        await AsyncStorage.setItem(KEYS.SHOP_NAME, name);
        return true;
    } catch (error) {
        console.error('Error saving shop name:', error);
        return false;
    }
};

export const getShopName = async () => {
    try {
        const name = await AsyncStorage.getItem(KEYS.SHOP_NAME);
        return name || 'My Sweet Shop';
    } catch (error) {
        console.error('Error getting shop name:', error);
        return 'My Sweet Shop';
    }
};

// Products
export const saveProducts = async (products) => {
    try {
        await AsyncStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
        return true;
    } catch (error) {
        console.error('Error saving products:', error);
        return false;
    }
};

export const getProducts = async () => {
    try {
        const data = await AsyncStorage.getItem(KEYS.PRODUCTS);
        if (data) {
            return JSON.parse(data);
        }
        // First time - save and return defaults
        await saveProducts(DEFAULT_PRODUCTS);
        return DEFAULT_PRODUCTS;
    } catch (error) {
        console.error('Error getting products:', error);
        return DEFAULT_PRODUCTS;
    }
};

// Token Data
export const saveTokenData = async (tokenData) => {
    try {
        await AsyncStorage.setItem(KEYS.TOKEN_DATA, JSON.stringify(tokenData));
        return true;
    } catch (error) {
        console.error('Error saving token data:', error);
        return false;
    }
};

export const getTokenData = async () => {
    try {
        const data = await AsyncStorage.getItem(KEYS.TOKEN_DATA);
        if (data) {
            return JSON.parse(data);
        }
        return { lastToken: 0, date: null };
    } catch (error) {
        console.error('Error getting token data:', error);
        return { lastToken: 0, date: null };
    }
};

// Day-wise Bill Storage (Optimized)
// Bills are stored per day for better performance: @bills_2026-02-03

const getBillsKeyForDate = (date) => `@bills_${date}`;

// Get ISO date string (YYYY-MM-DD) for today or from a Date object
const getISODate = (dateObj = new Date()) => {
    return dateObj.toISOString().split('T')[0];
};

// Save bill to its day's storage
export const saveBill = async (bill) => {
    try {
        // Always use ISO date format for storage key
        const isoDate = getISODate();
        const dateKey = getBillsKeyForDate(isoDate);
        const dayBills = await getDayBills(isoDate);
        dayBills.push({
            ...bill,
            isoDate, // Store ISO date for reference
            savedAt: Date.now(),
        });
        await AsyncStorage.setItem(dateKey, JSON.stringify(dayBills));
        return true;
    } catch (error) {
        console.error('Error saving bill:', error);
        return false;
    }
};

// Get bills for a specific date
export const getDayBills = async (date) => {
    try {
        const data = await AsyncStorage.getItem(getBillsKeyForDate(date));
        return data ? JSON.parse(data) : [];
    } catch (error) {
        console.error('Error getting day bills:', error);
        return [];
    }
};

// Get today's bills
export const getTodayBills = async () => {
    const today = new Date().toISOString().split('T')[0];
    return getDayBills(today);
};

// Get daily summary (total bills, revenue)
export const getDailySummary = async (date) => {
    const bills = await getDayBills(date);
    return {
        date,
        totalBills: bills.length,
        totalRevenue: bills.reduce((sum, b) => sum + (b.total || 0), 0),
        bills,
    };
};

// Get bills for date range
export const getBillsInRange = async (startDate, endDate) => {
    const allBills = [];
    const start = new Date(startDate);
    const end = new Date(endDate);

    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        const dateStr = d.toISOString().split('T')[0];
        const dayBills = await getDayBills(dateStr);
        allBills.push(...dayBills);
    }
    return allBills;
};

// Get all stored bill dates
export const getStoredBillDates = async () => {
    try {
        const allKeys = await AsyncStorage.getAllKeys();
        return allKeys
            .filter(k => k.startsWith('@bills_'))
            .map(k => k.replace('@bills_', ''))
            .sort()
            .reverse();
    } catch (error) {
        console.error('Error getting bill dates:', error);
        return [];
    }
};

// Cleanup old bills (older than specified days)
export const cleanupOldBills = async (daysToKeep = 30) => {
    try {
        const allKeys = await AsyncStorage.getAllKeys();
        const billKeys = allKeys.filter(k => k.startsWith('@bills_'));
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

        let deletedCount = 0;
        for (const key of billKeys) {
            const dateStr = key.replace('@bills_', '');
            if (new Date(dateStr) < cutoffDate) {
                await AsyncStorage.removeItem(key);
                deletedCount++;
            }
        }
        return deletedCount;
    } catch (error) {
        console.error('Error cleaning up old bills:', error);
        return 0;
    }
};

// Legacy support: Get recent bills (last N days)
export const getBillsHistory = async (days = 7) => {
    const endDate = new Date().toISOString().split('T')[0];
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    return getBillsInRange(startDate.toISOString().split('T')[0], endDate);
};

// Clear all data (for testing/reset)
export const clearAllData = async () => {
    try {
        await AsyncStorage.multiRemove(Object.values(KEYS));
        return true;
    } catch (error) {
        console.error('Error clearing data:', error);
        return false;
    }
};

export default {
    saveShopName,
    getShopName,
    saveProducts,
    getProducts,
    saveTokenData,
    getTokenData,
    // Day-wise bill storage
    saveBill,
    getDayBills,
    getTodayBills,
    getDailySummary,
    getBillsInRange,
    getStoredBillDates,
    cleanupOldBills,
    getBillsHistory,
    clearAllData,
};
