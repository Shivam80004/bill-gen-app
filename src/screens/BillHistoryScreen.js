// Bill History Screen - Shows all bills organized by date
import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { colors } from '../constants/colors';
import { getDayBills, getStoredBillDates, getDailySummary } from '../services/storage';
import { formatToken } from '../services/tokenService';

const BillHistoryScreen = ({ navigation }) => {
    const [billsByDate, setBillsByDate] = useState({});
    const [availableDates, setAvailableDates] = useState([]);
    const [selectedBill, setSelectedBill] = useState(null);
    const [showBillModal, setShowBillModal] = useState(false);

    // Load all bills on focus
    useFocusEffect(
        useCallback(() => {
            const loadAllBills = async () => {
                const dates = await getStoredBillDates();
                setAvailableDates(dates);

                const billsData = {};
                for (const date of dates) {
                    const summary = await getDailySummary(date);
                    billsData[date] = summary;
                }
                setBillsByDate(billsData);
            };
            loadAllBills();
        }, [])
    );

    const handleBillPress = (bill) => {
        setSelectedBill(bill);
        setShowBillModal(true);
    };

    const formatDate = (dateStr) => {
        const today = new Date().toISOString().split('T')[0];
        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

        if (dateStr === today) return 'Today';
        if (dateStr === yesterday) return 'Yesterday';

        const [year, month, day] = dateStr.split('-').map(Number);
        const date = new Date(year, month - 1, day);

        return date.toLocaleDateString('en-IN', {
            weekday: 'short',
            day: 'numeric',
            month: 'short'
        });
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <Text style={styles.backIcon}>←</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Bill History</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {availableDates.length > 0 ? (
                    availableDates.map((date) => {
                        const summary = billsByDate[date];
                        if (!summary) return null;

                        return (
                            <View key={date} style={styles.dateSection}>
                                {/* Date Header */}
                                <View style={styles.dateHeader}>
                                    <View>
                                        <Text style={styles.dateTitle}>{formatDate(date)}</Text>
                                        <Text style={styles.dateSubtitle}>{summary.totalBills} bills generated</Text>
                                    </View>
                                    <View style={styles.revenueBadge}>
                                        <Text style={styles.revenueLabel}>Total</Text>
                                        <Text style={styles.revenueValue}>₹{summary.totalRevenue}</Text>
                                    </View>
                                </View>

                                {/* Bills List */}
                                <View style={styles.billsList}>
                                    {summary.bills.slice().reverse().map((bill, index) => (
                                        <TouchableOpacity
                                            key={index}
                                            style={styles.billCard}
                                            onPress={() => handleBillPress(bill)}
                                            activeOpacity={0.7}
                                        >
                                            <View style={styles.billCardTop}>
                                                <View style={styles.tokenBadge}>
                                                    <Text style={styles.tokenText}>#{formatToken(bill.token)}</Text>
                                                </View>
                                                <Text style={styles.billTime}>{bill.time}</Text>
                                            </View>

                                            <View style={styles.billCardBody}>
                                                <Text style={styles.billItems} numberOfLines={1}>
                                                    {bill.items.map(i => i.name).join(', ')}
                                                </Text>
                                                <Text style={styles.billAmount}>₹{bill.total}</Text>
                                            </View>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>
                        );
                    })
                ) : (
                    <View style={styles.emptyContainer}>
                        <View style={styles.emptyIconBg}>
                            <Text style={styles.emptyIconText}>📋</Text>
                        </View>
                        <Text style={styles.emptyTitle}>No history found</Text>
                        <Text style={styles.emptySubtitle}>Your generated bills will appear here</Text>
                    </View>
                )}
            </ScrollView>

            {/* Bill Detail Modal */}
            <Modal
                visible={showBillModal}
                transparent
                animationType="fade"
                onRequestClose={() => setShowBillModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        {selectedBill && (
                            <View style={styles.receiptCard}>
                                <TouchableOpacity
                                    style={styles.modalCloseBtn}
                                    onPress={() => setShowBillModal(false)}
                                >
                                    <Text style={styles.modalCloseText}>✕</Text>
                                </TouchableOpacity>

                                <Text style={styles.modalShopName}>{selectedBill.shopName}</Text>

                                <View style={styles.modalTokenSection}>
                                    <Text style={styles.modalTokenTitle}>Token Number</Text>
                                    <Text style={styles.modalTokenValue}>#{formatToken(selectedBill.token)}</Text>
                                </View>

                                <View style={styles.modalShopSection}>
                                    <Text style={styles.modalDateTime}>{selectedBill.date} • {selectedBill.time}</Text>
                                </View>

                                <View style={styles.modalDivider} />

                                <ScrollView style={styles.modalItemsList} showsVerticalScrollIndicator={false}>
                                    {selectedBill.items.map((item, index) => (
                                        <View key={index} style={styles.modalItemRow}>
                                            <View style={{ flex: 2 }}>
                                                <Text style={styles.modalItemName}>{item.name}</Text>
                                                <Text style={styles.modalItemSub}>Price: ₹{item.price}</Text>
                                            </View>
                                            <Text style={styles.modalItemQty}>×{item.quantity} {item.unit || ''}</Text>
                                            <Text style={styles.modalItemAmt}>₹{item.price * item.quantity}</Text>
                                        </View>
                                    ))}
                                </ScrollView>

                                <View style={styles.modalDivider} />

                                <View style={styles.modalTotalRow}>
                                    <Text style={styles.modalTotalLabel}>Total Amount</Text>
                                    <Text style={styles.modalTotalValue}>₹{selectedBill.total}</Text>
                                </View>

                                <TouchableOpacity
                                    style={styles.modalDoneBtn}
                                    onPress={() => setShowBillModal(false)}
                                >
                                    <Text style={styles.modalDoneText}>Done</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    </View>
                </View>
            </Modal>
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
        paddingHorizontal: 20,
    },
    dateSection: {
        marginBottom: 30,
    },
    dateHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
        paddingHorizontal: 5,
    },
    dateTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: colors.text,
        marginBottom: 2,
    },
    dateSubtitle: {
        fontSize: 13,
        color: colors.textLight,
        fontWeight: '500',
    },
    revenueBadge: {
        alignItems: 'flex-end',
        backgroundColor: colors.surface,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 14,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 5,
        elevation: 1,
    },
    revenueLabel: {
        fontSize: 10,
        fontWeight: '700',
        color: colors.textLight,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    revenueValue: {
        fontSize: 15,
        fontWeight: '800',
        color: colors.success,
    },
    billsList: {
        gap: 12,
    },
    billCard: {
        backgroundColor: colors.surface,
        borderRadius: 18,
        padding: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    billCardTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    tokenBadge: {
        backgroundColor: colors.primaryLight,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    tokenText: {
        fontSize: 13,
        fontWeight: '700',
        color: colors.primary,
    },
    billTime: {
        fontSize: 12,
        color: colors.textLight,
        fontWeight: '500',
    },
    billCardBody: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    billItems: {
        fontSize: 14,
        color: colors.textSecondary,
        flex: 1,
        marginRight: 15,
    },
    billAmount: {
        fontSize: 18,
        fontWeight: '800',
        color: colors.text,
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 100,
    },
    emptyIconBg: {
        width: 80,
        height: 80,
        borderRadius: 30,
        backgroundColor: colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
    },
    emptyIconText: {
        fontSize: 32,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: colors.text,
        marginBottom: 8,
    },
    emptySubtitle: {
        fontSize: 14,
        color: colors.textSecondary,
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
        borderRadius: 28,
        padding: 24,
        maxHeight: '85%',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 10,
    },
    receiptCard: {
        position: 'relative',
    },
    modalCloseBtn: {
        position: 'absolute',
        top: -10,
        right: -10,
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: colors.surfaceAlt,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10,
    },
    modalCloseText: {
        fontSize: 14,
        color: colors.textSecondary,
    },
    receiptLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: colors.primary,
        textTransform: 'uppercase',
        letterSpacing: 2,
        textAlign: 'center',
        marginBottom: 25,
    },
    modalTokenSection: {
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTokenTitle: {
        fontSize: 12,
        color: colors.textLight,
        marginBottom: 4,
    },
    modalTokenValue: {
        fontSize: 36,
        fontWeight: '800',
        color: colors.text,
    },
    modalShopSection: {
        alignItems: 'center',
        marginBottom: 25,
    },
    modalShopName: {
        fontSize: 22,
        fontWeight: '800',
        color: colors.text,
        textAlign: 'center',
        marginBottom: 4,
    },
    modalDateTime: {
        fontSize: 13,
        color: colors.textSecondary,
    },
    modalDivider: {
        height: 1,
        backgroundColor: colors.border,
        borderStyle: 'dashed',
        borderWidth: 1,
        borderColor: colors.border,
        marginVertical: 10,
    },
    modalItemsList: {
        maxHeight: 250,
        marginVertical: 15,
    },
    modalItemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    modalItemName: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.text,
    },
    modalItemSub: {
        fontSize: 12,
        color: colors.textLight,
    },
    modalItemQty: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.textSecondary,
        marginHorizontal: 15,
    },
    modalItemAmt: {
        fontSize: 15,
        fontWeight: '700',
        color: colors.text,
    },
    modalTotalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 15,
    },
    modalTotalLabel: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.text,
    },
    modalTotalValue: {
        fontSize: 24,
        fontWeight: '800',
        color: colors.success,
    },
    modalDoneBtn: {
        backgroundColor: colors.primary,
        height: 56,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 10,
    },
    modalDoneText: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.textWhite,
    },
});

export default BillHistoryScreen;
