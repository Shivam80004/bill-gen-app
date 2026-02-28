// Bill Preview Screen - Shows generated bill with download option
import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../constants/colors';
import { useApp } from '../context/AppContext';
import { formatToken } from '../services/tokenService';
import { shareBill } from '../services/billService';
import { saveBill } from '../services/storage';

const BillPreviewScreen = ({ navigation }) => {
    const [billData, setBillData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSharing, setIsSharing] = useState(false);

    const { generateBillData, clearBill } = useApp();

    useEffect(() => {
        const prepareBill = async () => {
            try {
                const data = await generateBillData();
                setBillData(data);
                await saveBill(data);
            } catch (error) {
                console.error('Error generating bill:', error);
                Alert.alert('Error', 'Failed to generate bill');
            } finally {
                setIsLoading(false);
            }
        };
        prepareBill();
    }, []);

    const handleDownload = async () => {
        if (!billData) return;
        setIsSharing(true);
        try {
            await shareBill(billData);
        } catch (error) {
            console.error('Error sharing bill:', error);
            Alert.alert('Error', 'Failed to download/share bill');
        } finally {
            setIsSharing(false);
        }
    };

    const handleNewBill = () => {
        clearBill();
        navigation.reset({
            index: 0,
            routes: [{ name: 'Billing' }],
        });
    };

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={styles.loadingText}>Generating Bill...</Text>
            </View>
        );
    }

    if (!billData) {
        return (
            <View style={styles.loadingContainer}>
                <Text style={styles.errorText}>Failed to generate bill</Text>
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <Text style={styles.backText}>Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <Text style={styles.backIcon}>←</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Bill Details</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Receipt Card */}
                <View style={styles.receiptContainer}>
                    <View style={styles.receiptCard}>
                        {/* Receipt Label */}
                        <Text style={styles.shopNameText}>{billData.shopName}</Text>

                        {/* Token Section */}
                        <View style={styles.tokenSection}>
                            <Text style={styles.tokenTitle}>Token Number</Text>
                            <Text style={styles.tokenValue}>#{formatToken(billData.token)}</Text>
                        </View>

                        {/* Date/Time Info */}
                        <View style={styles.shopInfo}>
                            <Text style={styles.dateText}>{billData.date} • {billData.time}</Text>
                        </View>

                        <View style={styles.divider} />

                        {/* Items Table */}
                        <View style={styles.itemsTable}>
                            <View style={styles.tableHeader}>
                                <Text style={[styles.columnLabel, { flex: 2 }]}>Item Name</Text>
                                <Text style={[styles.columnLabel, { flex: 1, textAlign: 'center' }]}>Qty</Text>
                                <Text style={[styles.columnLabel, { flex: 1, textAlign: 'right' }]}>Price</Text>
                            </View>

                            {billData.items.map((item, index) => (
                                <View key={index} style={styles.itemRow}>
                                    <Text style={[styles.itemName, { flex: 2 }]} numberOfLines={1}>{item.name}</Text>
                                    <View style={{ flex: 1, alignItems: 'center' }}>
                                        <Text style={styles.itemQty}>{item.price} × {item.quantity} {item.unit || ''}</Text>
                                    </View>
                                    <View style={{ flex: 1, alignItems: 'flex-end' }}>
                                        <Text style={styles.itemPrice}>₹{item.price * item.quantity}</Text>
                                    </View>
                                </View>
                            ))}
                        </View>

                        <View style={styles.divider} />

                        {/* Total Section */}
                        <View style={styles.totalRow}>
                            <Text style={styles.totalLabel}>Grand Total</Text>
                            <Text style={styles.totalValue}>₹{billData.total}</Text>
                        </View>

                        {/* Scalloped Edge Effect (Mock) */}
                        <View style={styles.scallopContainer}>
                            {[...Array(15)].map((_, i) => (
                                <View key={i} style={styles.scallopCircle} />
                            ))}
                        </View>
                    </View>
                </View>
            </ScrollView>

            {/* Bottom Actions */}
            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.downloadBtn, isSharing && styles.disabledBtn]}
                    onPress={handleDownload}
                    disabled={isSharing}
                >
                    {isSharing ? (
                        <ActivityIndicator color={colors.textWhite} />
                    ) : (
                        <Text style={styles.downloadBtnText}>Download Receipt</Text>
                    )}
                </TouchableOpacity>

                <TouchableOpacity style={styles.newBillBtn} onPress={handleNewBill}>
                    <Text style={styles.newBillBtnText}>Close & New Bill</Text>
                </TouchableOpacity>
            </View>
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
        height: 30,
        borderRadius: 14,
        // backgroundColor: colors.surface,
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
        marginBottom: 10,
    },
    headerTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: colors.text,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background,
    },
    loadingText: {
        marginTop: 15,
        fontSize: 15,
        color: colors.textSecondary,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: 24,
        paddingBottom: 40,
    },
    receiptContainer: {
        alignItems: 'center',
        width: '100%',
    },
    receiptCard: {
        backgroundColor: colors.surface,
        width: '100%',
        borderRadius: 20,
        padding: 24,
        paddingBottom: 0, // Bottom has scallop circles
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.05,
        shadowRadius: 15,
        elevation: 5,
        position: 'relative',
        overflow: 'hidden',
    },
    receiptLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: colors.primary,
        textTransform: 'uppercase',
        letterSpacing: 2,
        textAlign: 'center',
        marginBottom: 20,
    },
    tokenSection: {
        alignItems: 'center',
        marginBottom: 24,
    },
    tokenTitle: {
        fontSize: 13,
        color: colors.textSecondary,
        marginBottom: 6,
    },
    tokenValue: {
        fontSize: 42,
        fontWeight: '800',
        color: colors.text,
    },
    shopInfo: {
        alignItems: 'center',
        marginBottom: 24,
    },
    shopNameText: {
        fontSize: 22,
        fontWeight: '900',
        color: colors.text,
        textAlign: 'center',
        marginBottom: 8,
    },
    dateText: {
        fontSize: 13,
        color: colors.textSecondary,
    },
    divider: {
        height: 1,
        backgroundColor: colors.border,
        borderStyle: 'dashed',
        borderWidth: 1,
        borderColor: colors.border,
        marginVertical: 4,
    },
    itemsTable: {
        marginVertical: 20,
    },
    tableHeader: {
        flexDirection: 'row',
        paddingBottom: 12,
        marginBottom: 10,
    },
    columnLabel: {
        fontSize: 11,
        fontWeight: '700',
        color: colors.textLight,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    itemRow: {
        flexDirection: 'row',
        paddingVertical: 10,
        alignItems: 'center',
    },
    itemName: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text,
    },
    itemQty: {
        fontSize: 14,
        color: colors.text,
    },
    itemPrice: {
        fontSize: 14,
        fontWeight: '700',
        color: colors.text,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 24,
    },
    totalLabel: {
        fontSize: 18,
        fontWeight: '700',
        color: colors.text,
    },
    totalValue: {
        fontSize: 28,
        fontWeight: '800',
        color: colors.text,
    },
    scallopContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '115%',
        marginLeft: '-7.5%',
        marginTop: 10,
        marginBottom: -8,
    },
    scallopCircle: {
        width: 16,
        height: 16,
        borderRadius: 8,
        backgroundColor: colors.surfaceAlt,
    },
    footer: {
        padding: 20,
        paddingBottom: 35,
        backgroundColor: colors.background,
        gap: 12,
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },
    downloadBtn: {
        backgroundColor: colors.primary,
        height: 56,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
        elevation: 5,
    },
    downloadBtnText: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.textWhite,
    },
    newBillBtn: {
        height: 56,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.surfaceAlt,
    },
    newBillBtnText: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.textSecondary,
    },
    disabledBtn: {
        backgroundColor: colors.textLight,
    },
    errorText: {
        fontSize: 16,
        color: colors.danger,
        marginBottom: 20,
    },
    backButton: {
        paddingHorizontal: 12,
        paddingVertical: 3,
        backgroundColor: '#fff',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
        borderRadius: 12,
    },
    backText: {
        color: colors.textWhite,
        fontWeight: '700',
    },
});

export default BillPreviewScreen;
