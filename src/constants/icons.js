// Built-in food/snack icons for offline use
// Using emoji as fallback icons (works on all Android devices)

export const ICONS = {
    // Sweets
    samosa: { emoji: '🥟', name: 'Samosa' },
    jalebi: { emoji: '🥨', name: 'Jalebi' },
    laddu: { emoji: '🟡', name: 'Laddu' },
    gulab_jamun: { emoji: '🍩', name: 'Gulab Jamun' },
    rasgulla: { emoji: '⚪', name: 'Rasgulla' },
    barfi: { emoji: '🍬', name: 'Barfi' },
    peda: { emoji: '🟠', name: 'Peda' },
    kaju_katli: { emoji: '💎', name: 'Kaju Katli' },

    // Snacks
    kachori: { emoji: '🥙', name: 'Kachori' },
    pakora: { emoji: '🧆', name: 'Pakora' },
    namkeen: { emoji: '🥜', name: 'Namkeen' },
    mixture: { emoji: '🍿', name: 'Mixture' },
    chips: { emoji: '🥔', name: 'Chips' },
    mathri: { emoji: '🍪', name: 'Mathri' },
    bhujia: { emoji: '🍝', name: 'Bhujia' },

    // Beverages
    tea: { emoji: '🍵', name: 'Tea' },
    coffee: { emoji: '☕', name: 'Coffee' },
    lassi: { emoji: '🥛', name: 'Lassi' },
    juice: { emoji: '🧃', name: 'Juice' },
    cold_drink: { emoji: '🥤', name: 'Cold Drink' },

    // Boxes/Packs
    sweet_box: { emoji: '🎁', name: 'Sweet Box' },
    snack_box: { emoji: '📦', name: 'Snack Box' },
    gift_pack: { emoji: '🎀', name: 'Gift Pack' },

    // Generic
    food: { emoji: '🍱', name: 'Food' },
    custom: { emoji: '📝', name: 'Custom' },
};

// Array of icon keys for icon picker
export const ICON_LIST = Object.keys(ICONS);

// Get icon by key
export const getIcon = (key) => ICONS[key] || ICONS.custom;

export default ICONS;
