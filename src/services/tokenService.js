// Token generation service with daily auto-reset
import { getTokenData, saveTokenData } from './storage';

// Get today's date as string (YYYY-MM-DD)
const getTodayString = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
};

// Generate next token number
export const generateToken = async () => {
    try {
        const tokenData = await getTokenData();
        const today = getTodayString();

        let newToken;

        // Check if it's a new day - reset token counter
        if (tokenData.date !== today) {
            newToken = 1;
        } else {
            newToken = (tokenData.lastToken || 0) + 1;
        }

        // Save new token data
        await saveTokenData({
            lastToken: newToken,
            date: today,
        });

        return newToken;
    } catch (error) {
        console.error('Error generating token:', error);
        // Fallback - return timestamp-based token
        return Math.floor(Date.now() % 10000);
    }
};

// Get current token without incrementing
export const getCurrentToken = async () => {
    try {
        const tokenData = await getTokenData();
        const today = getTodayString();

        if (tokenData.date !== today) {
            return 0; // Will start from 1 on next generation
        }

        return tokenData.lastToken || 0;
    } catch (error) {
        console.error('Error getting current token:', error);
        return 0;
    }
};

// Manual token reset
export const resetTokenCounter = async () => {
    try {
        await saveTokenData({
            lastToken: 0,
            date: getTodayString(),
        });
        return true;
    } catch (error) {
        console.error('Error resetting token:', error);
        return false;
    }
};

// Format token for display (e.g., "001", "012", "123")
export const formatToken = (token) => {
    return String(token).padStart(3, '0');
};

export default {
    generateToken,
    getCurrentToken,
    resetTokenCounter,
    formatToken,
};
