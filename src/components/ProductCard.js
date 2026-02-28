// Product card component - large visual button for quick product selection
import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet
} from 'react-native';
import { colors } from '../constants/colors';
import { getIcon } from '../constants/icons';

const ProductCard = ({ product, onPress, onLongPress }) => {
    const icon = getIcon(product.icon);

    return (
        <TouchableOpacity
            style={styles.card}
            onPress={() => onPress(product)}
            onLongPress={() => onLongPress && onLongPress(product)}
            activeOpacity={0.7}
        >
            <View style={styles.iconBg}>
                <Text style={styles.icon}>{icon.emoji}</Text>
            </View>
            <Text style={styles.name} numberOfLines={1}>{product.name}</Text>
            <Text style={styles.price}>₹{product.price}</Text>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: colors.surface,
        borderRadius: 20,
        padding: 12,
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 100,
        minHeight: 120,
        margin: 6,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
        borderWidth: 1,
        borderColor: colors.surfaceAlt,
    },
    iconBg: {
        width: 56,
        height: 56,
        borderRadius: 18,
        backgroundColor: colors.surfaceAlt,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 10,
    },
    icon: {
        fontSize: 32,
    },
    name: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text,
        textAlign: 'center',
        marginBottom: 4,
    },
    price: {
        fontSize: 15,
        fontWeight: '800',
        color: colors.primary,
    },
});

export default ProductCard;
