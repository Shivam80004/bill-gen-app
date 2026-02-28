// Main Billing Screen - Calculator-style UI with product panel
import React, { useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    StatusBar,
    Modal,
    Animated,
    Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../constants/colors';
import { useApp } from '../context/AppContext';
import { getIcon } from '../constants/icons';
import BillItem from '../components/BillItem';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const BillingScreen = ({ navigation }) => {
    const [displayValue, setDisplayValue] = useState('0');
    const [itemName, setItemName] = useState('');
    const [showCustomModal, setShowCustomModal] = useState(false);
    const [modalQuantity, setModalQuantity] = useState(1);
    const [selectedUnit, setSelectedUnit] = useState('Qty');

    const unitOptions = ['Qty', 'Box', 'Pkt', 'Kg', 'Gm'];

    const {
        shopName,
        products,
        billItems,
        addToBill,
        updateItemQuantity,
        removeFromBill,
        clearBill,
        getTotal,
        isLoading,
    } = useApp();

    // Calculator functions
    const handleNumberPress = (num) => {
        if (displayValue === '0' && num !== '.') {
            setDisplayValue(num);
        } else if (num === '.' && displayValue.includes('.')) {
            return;
        } else {
            setDisplayValue(displayValue + num);
        }
    };

    const handleClear = () => {
        setDisplayValue('0');
        setItemName('');
    };

    const handleBackspace = () => {
        if (displayValue.length > 1) {
            setDisplayValue(displayValue.slice(0, -1));
        } else {
            setDisplayValue('0');
        }
    };

    const handlePlusPress = () => {
        const price = parseFloat(displayValue);
        if (price > 0) {
            setModalQuantity(1);
            setShowCustomModal(true);
        }
        confirmAddItem();
    };

    const confirmAddItem = () => {
        const price = parseFloat(displayValue);
        if (price > 0) {
            addToBill({
                id: null,
                name: itemName.trim() || 'Item',
                price: price,
                quantity: modalQuantity,
                unit: selectedUnit,
                isCustom: true,
            });
            setShowCustomModal(false);
            handleClear();
            setSelectedUnit('Qty');
        }
    };

    const handleProductPress = (product) => {
        addToBill({
            id: product.id,
            name: product.name,
            price: product.price,
            icon: product.icon,
        });
    };

    const handleGenerateBill = () => {
        if (billItems.length === 0) return;
        navigation.navigate('BillPreview');
        setTimeout(() => {
            clearBill();
        }, 100);
    };

    const total = getTotal();

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <Text style={styles.loadingText}>Loading...</Text>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor={colors.background} />

            {/* Header */}
            <View style={styles.header}>
                <View style={{ width: 40 }} />
                <Text style={styles.shopName} numberOfLines={1}>{shopName}</Text>
                <TouchableOpacity
                    style={styles.settingsButton}
                    onPress={() => navigation.navigate('Settings')}
                >
                    <Text style={styles.settingsIcon}>⚙️</Text>
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.mainContent} showsVerticalScrollIndicator={false}>
                {/* Calculator Section */}
                <View style={styles.calculatorCard}>
                    {/* Display */}
                    <View style={styles.display}>
                        <Text style={styles.displayText}>
                            <Text style={styles.currencySymbol}>₹</Text>{displayValue}
                        </Text>
                    </View>

                    {/* Unit Toggle Row */}
                    <View style={styles.unitToggleRow}>
                        {unitOptions.map((unit) => (
                            <TouchableOpacity
                                key={unit}
                                style={[
                                    styles.unitToggleBtn,
                                    selectedUnit === unit && styles.unitToggleBtnActive
                                ]}
                                onPress={() => setSelectedUnit(unit)}
                            >
                                <Text style={[
                                    styles.unitToggleText,
                                    selectedUnit === unit && styles.unitToggleTextActive
                                ]}>{unit}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* Keypad */}
                    <View style={styles.keypad}>
                        <View style={styles.keypadRow}>
                            <KeyButton label="7" onPress={() => handleNumberPress('7')} />
                            <KeyButton label="8" onPress={() => handleNumberPress('8')} />
                            <KeyButton label="9" onPress={() => handleNumberPress('9')} />
                            <KeyButton label="0" onPress={() => handleNumberPress('0')} />
                        </View>
                        <View style={styles.keypadRow}>
                            <KeyButton label="4" onPress={() => handleNumberPress('4')} />
                            <KeyButton label="5" onPress={() => handleNumberPress('5')} />
                            <KeyButton label="6" onPress={() => handleNumberPress('6')} />
                            <KeyButton label="C" onPress={handleClear} isClear />
                        </View>
                        <View style={styles.keypadRow}>
                            <KeyButton label="1" onPress={() => handleNumberPress('1')} />
                            <KeyButton label="2" onPress={() => handleNumberPress('2')} />
                            <KeyButton label="3" onPress={() => handleNumberPress('3')} />
                            <KeyButton label="+" onPress={handlePlusPress} isPrimary />
                        </View>
                        {/* <View style={styles.keypadRow}>
                            <KeyButton label="C" onPress={handleClear} isClear />
                            <KeyButton label="0" onPress={() => handleNumberPress('0')} />
                            <KeyButton label="⌫" onPress={handleBackspace} />
                            <KeyButton label="+" onPress={handlePlusPress} isPrimary />
                        </View> */}
                    </View>
                </View>

                {/* Quick Products Horizontal Scroll */}
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.quickProductsScroll}
                    contentContainerStyle={styles.quickProductsContent}
                >
                    {products.slice(0, 8).map((product) => (
                        <TouchableOpacity
                            key={product.id}
                            style={styles.quickProductItem}
                            onPress={() => handleProductPress(product)}
                        >
                            <View style={styles.productIconWrapper}>
                                <Text style={styles.quickProductIcon}>{getIcon(product.icon).emoji}</Text>
                            </View>
                            <Text style={styles.quickProductName} numberOfLines={1}>{product.name}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {/* Live Bill Section */}
                <View style={styles.liveBillSection}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Live Bill ({billItems.length})</Text>
                    </View>

                    <View style={styles.billListHeader}>
                        <Text style={[styles.headerCol, { flex: 2 }]}>Name</Text>
                        <Text style={[styles.headerCol, { flex: 1, textAlign: 'center' }]}>Quantity</Text>
                        <Text style={[styles.headerCol, { flex: 1, textAlign: 'right' }]}>Price</Text>
                    </View>

                    {billItems.length === 0 ? (
                        <View style={styles.emptyBill}>
                            <Text style={styles.emptyText}>No items added yet</Text>
                        </View>
                    ) : (
                        <View style={styles.billItemsContainer}>
                            {billItems.map((item) => (
                                <BillItem
                                    key={item.billItemId}
                                    item={item}
                                    onIncrement={(id) => updateItemQuantity(id, item.quantity + 1)}
                                    onDecrement={(id) => updateItemQuantity(id, item.quantity - 1)}
                                    onRemove={(id) => removeFromBill(id)}
                                />
                            ))}
                        </View>
                    )}
                </View>
            </ScrollView>

            {/* Sticky Footer */}
            <View style={styles.stickyFooter}>
                <View style={styles.totalContainer}>
                    <Text style={styles.totalLabel}>TOTAL</Text>
                    <Text style={styles.totalValue}>₹{total}</Text>
                </View>
                <TouchableOpacity
                    style={[
                        styles.generateButton,
                        billItems.length === 0 && styles.disabledButton,
                    ]}
                    onPress={handleGenerateBill}
                    disabled={billItems.length === 0}
                >
                    <Text style={styles.generateText}>GENERATE BILL</Text>
                </TouchableOpacity>
            </View>

            {/* Add Custom Item Modal */}
            <Modal
                visible={showCustomModal}
                transparent
                animationType="fade"
                onRequestClose={() => setShowCustomModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Add Custom Item</Text>
                            <TouchableOpacity onPress={() => setShowCustomModal(false)}>
                                <Text style={styles.modalClose}>✕</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.modalBody}>
                            <View style={styles.priceDisplay}>
                                <Text style={styles.modalPriceLabel}>Price</Text>
                                <Text style={styles.modalPriceValue}>₹{displayValue}</Text>
                            </View>

                            <View style={styles.qtyContainer}>
                                <Text style={styles.qtyLabel}>Quantity</Text>
                                <View style={styles.qtyPicker}>
                                    <TouchableOpacity
                                        style={styles.qtyBtn}
                                        onPress={() => setModalQuantity(Math.max(1, modalQuantity - 1))}
                                    >
                                        <Text style={styles.qtyBtnText}>-</Text>
                                    </TouchableOpacity>
                                    <Text style={styles.qtyValue}>{modalQuantity}</Text>
                                    <TouchableOpacity
                                        style={styles.qtyBtn}
                                        onPress={() => setModalQuantity(modalQuantity + 1)}
                                    >
                                        <Text style={styles.qtyBtnText}>+</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>

                            <View style={styles.unitContainer}>
                                <Text style={styles.qtyLabel}>Select Unit</Text>
                                <View style={styles.unitPicker}>
                                    {unitOptions.map((unit) => (
                                        <TouchableOpacity
                                            key={unit}
                                            style={[
                                                styles.unitBtn,
                                                selectedUnit === unit && styles.unitBtnSelected
                                            ]}
                                            onPress={() => setSelectedUnit(unit)}
                                        >
                                            <Text style={[
                                                styles.unitBtnText,
                                                selectedUnit === unit && styles.unitBtnTextSelected
                                            ]}>{unit}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            <TouchableOpacity style={styles.confirmAddBtn} onPress={confirmAddItem}>
                                <Text style={styles.confirmAddText}>Add to Bill</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const KeyButton = ({ label, onPress, isAction, isPrimary, isClear }) => (
    <TouchableOpacity
        style={[
            styles.keyBtn,
            isAction && styles.keyBtnAction,
            isPrimary && styles.keyBtnPrimary,
            isClear && styles.keyBtnClear,
        ]}
        onPress={onPress}
        activeOpacity={0.7}
    >
        <Text style={[
            styles.keyText,
            isAction && styles.keyTextAction,
            isPrimary && styles.keyTextPrimary,
            isClear && styles.keyTextClear,
        ]}>{label}</Text>
    </TouchableOpacity>
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background,
    },
    loadingText: {
        fontSize: 16,
        color: colors.textSecondary,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 12,
        backgroundColor: colors.background,
    },
    shopName: {
        fontSize: 17,
        fontWeight: '700',
        color: colors.text,
        textAlign: 'center',
        flex: 1,
    },
    settingsButton: {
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
    settingsIcon: {
        fontSize: 18,
    },
    mainContent: {
        flex: 1,
    },
    calculatorCard: {
        backgroundColor: colors.surface,
        marginHorizontal: 20,
        marginTop: 10,
        borderRadius: 24,
        padding: 16,
        // Soft shadow
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 12,
        elevation: 3,
    },
    display: {
        alignItems: 'flex-end',
        paddingVertical: 10,
        paddingHorizontal: 8,
    },
    displayText: {
        fontSize: 48,
        fontWeight: 'bold',
        color: colors.text,
    },
    currencySymbol: {
        color: colors.textSecondary,
        fontSize: 32,
    },
    unitToggleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: colors.surfaceAlt,
    },
    unitToggleBtn: {
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 12,
        backgroundColor: colors.surfaceAlt,
        minWidth: 50,
        alignItems: 'center',
    },
    unitToggleBtnActive: {
        backgroundColor: colors.primary,
    },
    unitToggleText: {
        fontSize: 12,
        fontWeight: '700',
        color: colors.textSecondary,
    },
    unitToggleTextActive: {
        color: colors.textWhite,
    },
    keypad: {
        gap: 10,
    },
    keypadRow: {
        flexDirection: 'row',
        gap: 10,
    },
    keyBtn: {
        flex: 1,
        aspectRatio: 1.4,
        borderRadius: 14,
        backgroundColor: colors.surfaceAlt,
        alignItems: 'center',
        justifyContent: 'center',
    },
    keyText: {
        fontSize: 22,
        fontWeight: '600',
        color: colors.keypadText,
    },
    keyBtnAction: {
        backgroundColor: colors.surfaceAlt,
    },
    keyTextAction: {
        color: colors.textSecondary,
        fontSize: 24,
    },
    keyBtnPrimary: {
        backgroundColor: colors.primary,
    },
    keyTextPrimary: {
        color: colors.textWhite,
        fontSize: 24,
    },
    keyBtnClear: {
        backgroundColor: '#FEE2E2',
    },
    keyTextClear: {
        color: '#EF4444',
    },
    quickProductsScroll: {
        marginTop: 20,
        paddingLeft: 20,
    },
    quickProductsContent: {
        paddingRight: 40,
        gap: 16,
    },
    quickProductItem: {
        alignItems: 'center',
        width: 70,
    },
    productIconWrapper: {
        width: 64,
        height: 64,
        borderRadius: 20,
        backgroundColor: colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    quickProductIcon: {
        fontSize: 28,
    },
    quickProductName: {
        fontSize: 12,
        color: colors.textSecondary,
        fontWeight: '500',
    },
    liveBillSection: {
        marginTop: 30,
        paddingHorizontal: 20,
        paddingBottom: 150,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: colors.text,
        marginBottom: 16,
    },
    billListHeader: {
        flexDirection: 'row',
        paddingBottom: 8,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        marginBottom: 8,
    },
    headerCol: {
        fontSize: 12,
        color: colors.textLight,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    billItemsContainer: {
        gap: 4,
    },
    billItemRow: {
        flexDirection: 'row',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: colors.surfaceAlt,
        alignItems: 'center',
    },
    itemName: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.text,
    },
    itemQty: {
        fontSize: 15,
        color: colors.text,
    },
    itemPrice: {
        fontSize: 15,
        fontWeight: '700',
        color: colors.text,
    },
    emptyBill: {
        alignItems: 'center',
        paddingVertical: 40,
    },
    emptyText: {
        color: colors.textLight,
        fontSize: 14,
    },
    stickyFooter: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: colors.background,
        padding: 20,
        paddingBottom: 35,
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },
    totalContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginBottom: 16,
    },
    totalLabel: {
        fontSize: 13,
        fontWeight: '600',
        color: colors.textLight,
        letterSpacing: 1,
    },
    totalValue: {
        fontSize: 28,
        fontWeight: '800',
        color: colors.text,
    },
    generateButton: {
        backgroundColor: colors.primary,
        height: 56,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 8,
    },
    disabledButton: {
        backgroundColor: colors.textLight,
        shadowOpacity: 0,
        elevation: 0,
    },
    generateText: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.textWhite,
        letterSpacing: 0.5,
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
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: colors.text,
    },
    modalClose: {
        fontSize: 20,
        color: colors.textSecondary,
    },
    modalBody: {
        gap: 20,
    },
    priceDisplay: {
        backgroundColor: colors.surfaceAlt,
        borderRadius: 16,
        padding: 16,
    },
    modalPriceLabel: {
        fontSize: 12,
        color: colors.textSecondary,
        marginBottom: 4,
    },
    modalPriceValue: {
        fontSize: 32,
        fontWeight: '800',
        color: colors.text,
    },
    qtyContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    qtyLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
    },
    qtyPicker: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surfaceAlt,
        borderRadius: 12,
        padding: 4,
    },
    qtyBtn: {
        width: 40,
        height: 40,
        borderRadius: 10,
        backgroundColor: colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
    },
    qtyBtnText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.text,
    },
    qtyValue: {
        width: 40,
        textAlign: 'center',
        fontSize: 18,
        fontWeight: '700',
        color: colors.text,
    },
    unitContainer: {
        marginTop: 10,
    },
    unitPicker: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginTop: 10,
    },
    unitBtn: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 10,
        backgroundColor: colors.surfaceAlt,
        minWidth: 50,
        alignItems: 'center',
    },
    unitBtnSelected: {
        backgroundColor: colors.primary,
    },
    unitBtnText: {
        fontSize: 13,
        fontWeight: '600',
        color: colors.textSecondary,
    },
    unitBtnTextSelected: {
        color: colors.textWhite,
    },
    confirmAddBtn: {
        backgroundColor: colors.primary,
        height: 54,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 10,
    },
    confirmAddText: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.textWhite,
    },
});

export default BillingScreen;
