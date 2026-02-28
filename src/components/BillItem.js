// Bill item row component - displays item in bill list
import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet
} from 'react-native';
import { colors } from '../constants/colors';

const BillItem = ({ item, onIncrement, onDecrement, onRemove }) => {
    const total = item.price * item.quantity;

    return (
        <View style={styles.container}>
            <View style={styles.info}>
                <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.pricePerUnit}>₹{item.price} / {item.unit || 'Pc'}</Text>
            </View>

            <View style={styles.controls}>
                <TouchableOpacity
                    style={styles.qtyBtn}
                    onPress={() => onDecrement(item.billItemId)}
                >
                    <Text style={styles.qtyBtnText}>−</Text>
                </TouchableOpacity>

                <Text style={styles.quantity}>{item.quantity}</Text>

                <TouchableOpacity
                    style={styles.qtyBtn}
                    onPress={() => onIncrement(item.billItemId)}
                >
                    <Text style={styles.qtyBtnText}>+</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.totalContainer}>
                <Text style={styles.totalText}>₹{total}</Text>
            </View>

            <TouchableOpacity
                style={styles.removeBtn}
                onPress={() => onRemove(item.billItemId)}
            >
                <Text style={styles.removeIcon}>✕</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surface,
        paddingVertical: 12,
        paddingHorizontal: 15,
        borderRadius: 16,
        marginBottom: 8,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 5,
        elevation: 1,
    },
    info: {
        flex: 1,
        marginRight: 10,
    },
    name: {
        fontSize: 15,
        fontWeight: '700',
        color: colors.text,
        marginBottom: 2,
    },
    pricePerUnit: {
        fontSize: 12,
        color: colors.textLight,
        fontWeight: '500',
    },
    controls: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surfaceAlt,
        borderRadius: 12,
        padding: 4,
        marginRight: 15,
    },
    qtyBtn: {
        width: 28,
        height: 28,
        borderRadius: 8,
        backgroundColor: colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 1,
    },
    qtyBtnText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.text,
    },
    quantity: {
        fontSize: 14,
        fontWeight: '700',
        color: colors.text,
        marginHorizontal: 12,
        minWidth: 20,
        textAlign: 'center',
    },
    totalContainer: {
        minWidth: 70,
        alignItems: 'flex-end',
        marginRight: 10,
    },
    totalText: {
        fontSize: 16,
        fontWeight: '800',
        color: colors.text,
    },
    removeBtn: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#FEE2E2',
        alignItems: 'center',
        justifyContent: 'center',
    },
    removeIcon: {
        fontSize: 14,
        fontWeight: 'bold',
        color: colors.danger,
    },
});

export default BillItem;
