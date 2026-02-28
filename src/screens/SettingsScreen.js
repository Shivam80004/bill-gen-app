// Settings Screen - Shop & product management
import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    TextInput,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    Alert,
    Modal,
    FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { colors } from '../constants/colors';
import { useApp } from '../context/AppContext';
import { getIcon } from '../constants/icons';
import { resetTokenCounter, formatToken } from '../services/tokenService';
import { getTodayBills, getDayBills, getStoredBillDates } from '../services/storage';
import IconPicker from '../components/IconPicker';

const SettingsScreen = ({ navigation }) => {
    const {
        shopName,
        updateShopName,
        products,
        addProduct,
        editProduct,
        deleteProduct
    } = useApp();

    const [editingShopName, setEditingShopName] = useState(shopName);
    const [showProductModal, setShowProductModal] = useState(false);
    const [showIconPicker, setShowIconPicker] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);

    // Product form state
    const [productName, setProductName] = useState('');
    const [productPrice, setProductPrice] = useState('');
    const [productIcon, setProductIcon] = useState('food');

    const handleSaveShopName = () => {
        if (editingShopName.trim()) {
            updateShopName(editingShopName.trim());
            Alert.alert('Saved', 'Shop name updated successfully');
        }
    };

    const handleAddProduct = () => {
        setEditingProduct(null);
        setProductName('');
        setProductPrice('');
        setProductIcon('food');
        setShowProductModal(true);
    };

    const handleEditProduct = (product) => {
        setEditingProduct(product);
        setProductName(product.name);
        setProductPrice(product.price.toString());
        setProductIcon(product.icon);
        setShowProductModal(true);
    };

    const handleDeleteProduct = (product) => {
        Alert.alert(
            'Delete Product',
            `Are you sure you want to delete "${product.name}"?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => deleteProduct(product.id),
                },
            ]
        );
    };

    const handleSaveProduct = async () => {
        if (!productName.trim() || !productPrice) {
            Alert.alert('Error', 'Please enter product name and price');
            return;
        }

        const price = parseFloat(productPrice);
        if (isNaN(price) || price <= 0) {
            Alert.alert('Error', 'Please enter a valid price');
            return;
        }

        if (editingProduct) {
            await editProduct(editingProduct.id, {
                name: productName.trim(),
                price,
                icon: productIcon,
            });
        } else {
            await addProduct({
                name: productName.trim(),
                price,
                icon: productIcon,
            });
        }

        setShowProductModal(false);
    };

    const handleResetToken = () => {
        Alert.alert(
            'Reset Token Counter',
            'This will reset the token number to 1. Continue?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Reset',
                    onPress: async () => {
                        await resetTokenCounter();
                        Alert.alert('Success', 'Token counter has been reset');
                    },
                },
            ]
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <Text style={styles.backIcon}>←</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Settings</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Shop Name Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Shop Settings</Text>
                    <View style={styles.card}>
                        <Text style={styles.inputLabel}>Shop Name</Text>
                        <TextInput
                            style={styles.input}
                            value={editingShopName}
                            onChangeText={setEditingShopName}
                            placeholder="Enter shop name"
                            placeholderTextColor={colors.textLight}
                        />
                        <TouchableOpacity
                            style={[styles.saveButton, editingShopName === shopName && styles.disabledBtn]}
                            onPress={handleSaveShopName}
                            disabled={editingShopName === shopName}
                        >
                            <Text style={styles.saveButtonText}>Update Name</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Products Section */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Product List</Text>
                        <TouchableOpacity
                            style={styles.addButton}
                            onPress={handleAddProduct}
                        >
                            <Text style={styles.addButtonText}>+ New Product</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.productListContainer}>
                        {products.length === 0 ? (
                            <View style={styles.emptyProducts}>
                                <Text style={styles.emptyText}>No products added yet</Text>
                            </View>
                        ) : (
                            products.map((product) => {
                                const icon = getIcon(product.icon);
                                return (
                                    <View key={product.id} style={styles.productCard}>
                                        <View style={styles.productIconBg}>
                                            <Text style={styles.productIcon}>{icon.emoji}</Text>
                                        </View>
                                        <View style={styles.productInfo}>
                                            <Text style={styles.productName}>{product.name}</Text>
                                            <Text style={styles.productPrice}>₹{product.price}</Text>
                                        </View>
                                        <View style={styles.productActions}>
                                            <TouchableOpacity
                                                style={styles.iconBtn}
                                                onPress={() => handleEditProduct(product)}
                                            >
                                                <Text style={styles.btnIconText}>✏️</Text>
                                            </TouchableOpacity>
                                            <TouchableOpacity
                                                style={[styles.iconBtn, styles.deleteBtn]}
                                                onPress={() => handleDeleteProduct(product)}
                                            >
                                                <Text style={styles.btnIconText}>🗑️</Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                );
                            })
                        )}
                    </View>
                </View>

                {/* Bill History Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>History</Text>
                    <TouchableOpacity
                        style={styles.historyCard}
                        onPress={() => navigation.navigate('BillHistory')}
                    >
                        <View style={styles.historyInfo}>
                            <Text style={styles.historyTitle}>Full Bill History</Text>
                            <Text style={styles.historySubtitle}>View and manage all past bills</Text>
                        </View>
                        <Text style={styles.chevron}>→</Text>
                    </TouchableOpacity>
                </View>

                {/* Token Reset Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Maintenance</Text>
                    <View style={styles.card}>
                        <TouchableOpacity
                            style={styles.resetButton}
                            onPress={handleResetToken}
                        >
                            <Text style={styles.resetButtonText}>Reset Token Counter</Text>
                        </TouchableOpacity>
                        <Text style={styles.hintText}>This will start token numbers from 1 again.</Text>
                    </View>
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>

            {/* Product Modal */}
            <Modal
                visible={showProductModal}
                transparent
                animationType="fade"
                onRequestClose={() => setShowProductModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>
                                {editingProduct ? 'Edit Product' : 'Add Product'}
                            </Text>
                        </View>

                        <TouchableOpacity
                            style={styles.iconPickerBtn}
                            onPress={() => setShowIconPicker(true)}
                        >
                            <View style={styles.selectedIconBg}>
                                <Text style={styles.selectedIconText}>
                                    {getIcon(productIcon).emoji}
                                </Text>
                            </View>
                            <Text style={styles.changeIconText}>Change Icon</Text>
                        </TouchableOpacity>

                        <View style={styles.formGroup}>
                            <Text style={styles.formLabel}>Product Name</Text>
                            <TextInput
                                style={styles.formInput}
                                value={productName}
                                onChangeText={setProductName}
                                placeholder="e.g., Samosa"
                                placeholderTextColor={colors.textLight}
                            />
                        </View>

                        <View style={styles.formGroup}>
                            <Text style={styles.formLabel}>Price (₹)</Text>
                            <TextInput
                                style={styles.formInput}
                                value={productPrice}
                                onChangeText={setProductPrice}
                                placeholder="0.00"
                                placeholderTextColor={colors.textLight}
                                keyboardType="numeric"
                            />
                        </View>

                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                style={styles.cancelBtn}
                                onPress={() => setShowProductModal(false)}
                            >
                                <Text style={styles.cancelBtnText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.confirmBtn}
                                onPress={handleSaveProduct}
                            >
                                <Text style={styles.confirmBtnText}>
                                    {editingProduct ? 'Update Product' : 'Add Product'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Icon Picker */}
            <IconPicker
                visible={showIconPicker}
                onClose={() => setShowIconPicker(false)}
                onSelect={setProductIcon}
                selectedIcon={productIcon}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.surfaceAlt,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: colors.surfaceAlt,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 14,
        backgroundColor: colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    backIcon: {
        fontSize: 22,
        color: colors.text,
        fontWeight: '900',
        marginBottom: 5,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: colors.text,
    },
    content: {
        flex: 1,
        padding: 20,
    },
    section: {
        marginBottom: 25,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: colors.textLight,
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 10,
    },
    card: {
        backgroundColor: colors.surface,
        borderRadius: 20,
        padding: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    inputLabel: {
        fontSize: 13,
        fontWeight: '600',
        color: colors.textSecondary,
        marginBottom: 8,
    },
    input: {
        backgroundColor: colors.surfaceAlt,
        borderRadius: 12,
        padding: 15,
        fontSize: 16,
        color: colors.text,
        marginBottom: 15,
        fontWeight: '500',
    },
    saveButton: {
        backgroundColor: colors.primary,
        borderRadius: 12,
        padding: 15,
        alignItems: 'center',
    },
    saveButtonText: {
        color: colors.textWhite,
        fontWeight: '700',
        fontSize: 15,
    },
    disabledBtn: {
        backgroundColor: colors.textLight,
        opacity: 0.5,
    },
    addButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
    addButtonText: {
        color: colors.primary,
        fontWeight: '700',
        fontSize: 14,
    },
    productListContainer: {
        gap: 12,
    },
    productCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surface,
        padding: 12,
        borderRadius: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 5,
        elevation: 1,
    },
    productIconBg: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: colors.surfaceAlt,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 15,
    },
    productIcon: {
        fontSize: 24,
    },
    productInfo: {
        flex: 1,
    },
    productName: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.text,
    },
    productPrice: {
        fontSize: 14,
        color: colors.primary,
        fontWeight: '700',
        marginTop: 2,
    },
    productActions: {
        flexDirection: 'row',
        gap: 8,
    },
    iconBtn: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: colors.surfaceAlt,
        alignItems: 'center',
        justifyContent: 'center',
    },
    deleteBtn: {
        backgroundColor: '#FEE2E2',
    },
    btnIconText: {
        fontSize: 16,
    },
    emptyProducts: {
        backgroundColor: colors.surface,
        borderRadius: 16,
        padding: 30,
        alignItems: 'center',
    },
    emptyText: {
        color: colors.textLight,
        fontSize: 14,
    },
    historyCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surface,
        padding: 20,
        borderRadius: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    historyInfo: {
        flex: 1,
    },
    historyTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.text,
        marginBottom: 4,
    },
    historySubtitle: {
        fontSize: 13,
        color: colors.textSecondary,
    },
    chevron: {
        fontSize: 20,
        color: colors.textLight,
    },
    resetButton: {
        backgroundColor: '#FEE2E2',
        borderRadius: 12,
        padding: 15,
        alignItems: 'center',
        marginBottom: 10,
    },
    resetButtonText: {
        color: colors.danger,
        fontWeight: '700',
        fontSize: 15,
    },
    hintText: {
        fontSize: 12,
        color: colors.textLight,
        textAlign: 'center',
    },
    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        padding: 24,
    },
    modalContent: {
        backgroundColor: colors.surface,
        borderRadius: 24,
        padding: 24,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 10,
    },
    modalHeader: {
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: colors.text,
        textAlign: 'center',
    },
    iconPickerBtn: {
        alignItems: 'center',
        marginBottom: 24,
    },
    selectedIconBg: {
        width: 80,
        height: 80,
        borderRadius: 25,
        backgroundColor: colors.surfaceAlt,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 10,
    },
    selectedIconText: {
        fontSize: 40,
    },
    changeIconText: {
        fontSize: 13,
        fontWeight: '600',
        color: colors.primary,
    },
    formGroup: {
        marginBottom: 20,
    },
    formLabel: {
        fontSize: 13,
        fontWeight: '700',
        color: colors.textSecondary,
        marginBottom: 8,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    formInput: {
        backgroundColor: colors.surfaceAlt,
        borderRadius: 14,
        padding: 15,
        fontSize: 16,
        color: colors.text,
        fontWeight: '500',
    },
    modalButtons: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 10,
    },
    cancelBtn: {
        flex: 1,
        height: 54,
        borderRadius: 14,
        backgroundColor: colors.surfaceAlt,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cancelBtnText: {
        fontSize: 15,
        fontWeight: '700',
        color: colors.textSecondary,
    },
    confirmBtn: {
        flex: 2,
        height: 54,
        borderRadius: 14,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    confirmBtnText: {
        fontSize: 15,
        fontWeight: '700',
        color: colors.textWhite,
    },
});

export default SettingsScreen;
