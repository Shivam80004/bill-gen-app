// Custom item modal - for adding variable price items
import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Modal,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { colors } from '../constants/colors';

const CustomItemModal = ({ visible, onClose, onAdd }) => {
    const [price, setPrice] = useState('');
    const [quantity, setQuantity] = useState('1');
    const [name, setName] = useState('');

    const handleAdd = () => {
        const priceNum = parseFloat(price);
        const qtyNum = 1;

        if (!priceNum || priceNum <= 0) {
            return;
        }

        onAdd({
            id: null,
            name: name.trim() || 'Custom Item',
            price: priceNum,
            quantity: qtyNum,
            isCustom: true,
        });

        setPrice('');
        setQuantity('1');
        setName('');
        onClose();
    };

    const handleClose = () => {
        setPrice('');
        setQuantity('1');
        setName('');
        onClose();
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={handleClose}
        >
            <KeyboardAvoidingView
                style={styles.overlay}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <View style={styles.container}>
                    <View style={styles.header}>
                        <Text style={styles.title}>Add Custom Item</Text>
                        <TouchableOpacity style={styles.closeBtn} onPress={handleClose}>
                            <Text style={styles.closeIcon}>✕</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.form} showsVerticalScrollIndicator={false}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Price (₹)</Text>
                            <TextInput
                                style={styles.input}
                                value={price}
                                onChangeText={setPrice}
                                keyboardType="numeric"
                                placeholder="0.00"
                                placeholderTextColor={colors.textLight}
                                autoFocus
                            />
                        </View>


                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Item Name (Optional)</Text>
                            <TextInput
                                style={styles.input}
                                value={name}
                                onChangeText={setName}
                                placeholder="e.g., Special Mix"
                                placeholderTextColor={colors.textLight}
                            />
                        </View>
                    </ScrollView>

                    <TouchableOpacity
                        style={[styles.addBtn, !price && styles.disabledBtn]}
                        onPress={handleAdd}
                        disabled={!price}
                    >
                        <Text style={styles.addBtnText}>Add to Bill</Text>
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        padding: 24,
    },
    container: {
        backgroundColor: colors.surface,
        borderRadius: 28,
        padding: 24,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 10,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 25,
    },
    title: {
        fontSize: 20,
        fontWeight: '800',
        color: colors.text,
    },
    closeBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: colors.surfaceAlt,
        alignItems: 'center',
        justifyContent: 'center',
    },
    closeIcon: {
        fontSize: 14,
        color: colors.textSecondary,
    },
    form: {
        marginBottom: 10,
    },
    inputGroup: {
        marginBottom: 20,
    },
    label: {
        fontSize: 13,
        fontWeight: '700',
        color: colors.textSecondary,
        marginBottom: 8,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    input: {
        backgroundColor: colors.surfaceAlt,
        borderRadius: 14,
        padding: 15,
        fontSize: 16,
        color: colors.text,
        fontWeight: '500',
    },
    quantityRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surfaceAlt,
        borderRadius: 14,
        padding: 6,
    },
    qtyInput: {
        flex: 1,
        fontSize: 18,
        fontWeight: '700',
        color: colors.text,
        paddingVertical: 10,
    },
    qtyBtn: {
        width: 44,
        height: 44,
        borderRadius: 10,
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
        fontSize: 20,
        color: colors.text,
        fontWeight: '600',
    },
    addBtn: {
        backgroundColor: colors.primary,
        height: 56,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 10,
    },
    addBtnText: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.textWhite,
    },
    disabledBtn: {
        opacity: 0.5,
        backgroundColor: colors.textLight,
    },
});

export default CustomItemModal;
