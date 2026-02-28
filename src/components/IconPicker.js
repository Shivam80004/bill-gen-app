// Icon picker component - for selecting product icons
import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Modal,
    StyleSheet,
    ScrollView,
    Dimensions,
} from 'react-native';
import { colors } from '../constants/colors';
import { ICONS, ICON_LIST } from '../constants/icons';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const IconPicker = ({ visible, onClose, onSelect, selectedIcon }) => {
    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <TouchableOpacity
                    style={styles.backdrop}
                    activeOpacity={1}
                    onPress={onClose}
                />
                <View style={styles.container}>
                    <View style={styles.header}>
                        <Text style={styles.title}>Select Icon</Text>
                        <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                            <Text style={styles.closeIcon}>✕</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView
                        style={styles.scrollView}
                        contentContainerStyle={styles.grid}
                        showsVerticalScrollIndicator={false}
                    >
                        {ICON_LIST.map((key) => {
                            const icon = ICONS[key];
                            const isSelected = selectedIcon === key;

                            return (
                                <TouchableOpacity
                                    key={key}
                                    style={[
                                        styles.iconButton,
                                        isSelected && styles.selectedButton,
                                    ]}
                                    onPress={() => {
                                        onSelect(key);
                                        onClose();
                                    }}
                                >
                                    <View style={[styles.iconBg, isSelected && styles.selectedIconBg]}>
                                        <Text style={styles.iconEmoji}>{icon.emoji}</Text>
                                    </View>
                                    <Text style={[styles.iconName, isSelected && styles.selectedIconName]} numberOfLines={1}>
                                        {icon.name}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>
                </View>
            </View>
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
    backdrop: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
    container: {
        backgroundColor: colors.surface,
        borderRadius: 28,
        maxHeight: SCREEN_HEIGHT * 0.7,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 10,
        overflow: 'hidden',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    title: {
        fontSize: 18,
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
    scrollView: {
        padding: 10,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingBottom: 20,
    },
    iconButton: {
        width: '33.33%',
        padding: 10,
        alignItems: 'center',
    },
    iconBg: {
        width: 64,
        height: 64,
        borderRadius: 20,
        backgroundColor: colors.surfaceAlt,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    selectedIconBg: {
        backgroundColor: colors.primary,
    },
    iconEmoji: {
        fontSize: 32,
    },
    iconName: {
        fontSize: 12,
        fontWeight: '600',
        color: colors.textSecondary,
        textAlign: 'center',
    },
    selectedIconName: {
        color: colors.primary,
        fontWeight: '700',
    },
    selectedButton: {
        // Subtle highlight if needed
    },
});

export default IconPicker;
