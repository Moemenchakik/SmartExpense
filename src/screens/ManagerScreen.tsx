import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  RefreshControl,
} from 'react-native';
import { theme } from '../theme/theme';
import {
  Check,
  X,
  Clock,
  Filter,
  ShoppingBag,
  LogOut
} from 'lucide-react-native';
import api from '../api/client';
import { Expense } from '../types';
import { useAuth } from '../context/AuthContext';

const ManagerScreen = () => {
  const { logout } = useAuth();
  const [pendingExpenses, setPendingExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchPending = useCallback(async () => {
    try {
      const response = await api.get('/expenses/pending');
      setPendingExpenses(response.data);
    } catch (error) {
      // Handled by interceptor
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchPending();
  }, [fetchPending]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchPending();
  };

  const handleAction = async (id: string, action: 'Approved' | 'Rejected') => {
    setProcessingId(id);
    try {
      await api.put(`/expenses/${id}/status`, { status: action });
      Alert.alert('Success', `Expense ${action.toLowerCase()} successfully`);
      fetchPending();
    } catch (error) {
      Alert.alert('Error', 'Failed to update expense status');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Approvals</Text>
          <Text style={styles.headerSubTitle}>Manager Portal</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.iconBtn}>
            <Filter size={20} color={theme.colors.text} />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.iconBtn, { marginLeft: 12 }]} onPress={logout}>
            <LogOut size={20} color={theme.colors.danger} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.colors.primary]} />
        }
      >
        <View style={styles.summaryCard}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryCount}>{pendingExpenses.length}</Text>
            <Text style={styles.summaryLabel}>Pending</Text>
          </View>
          <View style={[styles.summaryItem, { borderLeftWidth: 1, borderLeftColor: theme.colors.border }]}>
            <Text style={[styles.summaryCount, { color: theme.colors.secondary }]}>0</Text>
            <Text style={styles.summaryLabel}>Approved Today</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Pending Requests</Text>

        {loading ? (
          <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 40 }} />
        ) : pendingExpenses.length === 0 ? (
          <View style={styles.emptyState}>
            <Check size={48} color={theme.colors.secondary} />
            <Text style={styles.emptyText}>All caught up! No pending approvals.</Text>
          </View>
        ) : (
          pendingExpenses.map((item: any) => (
            <View key={item._id} style={styles.expenseCard}>
              <View style={styles.cardHeader}>
                <View style={styles.userInfo}>
                  <View style={styles.userAvatar}>
                    <Text style={styles.avatarText}>{item.userId?.name?.[0] || '?'}</Text>
                  </View>
                  <View>
                    <Text style={styles.userName}>{item.userId?.name || 'Unknown User'}</Text>
                    <Text style={styles.userEmail}>{item.userId?.email || 'N/A'}</Text>
                  </View>
                </View>
                <Text style={styles.amount}>${item.amount.toFixed(2)}</Text>
              </View>

              <View style={styles.cardDetails}>
                <View style={styles.detailItem}>
                  <ShoppingBag size={14} color={theme.colors.textSecondary} />
                  <Text style={styles.detailText}>{item.merchant}</Text>
                </View>
                <View style={styles.detailItem}>
                  <Clock size={14} color={theme.colors.textSecondary} />
                  <Text style={styles.detailText}>
                    {new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </Text>
                </View>
              </View>

              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={[styles.actionBtn, styles.rejectBtn]}
                  onPress={() => handleAction(item._id, 'Rejected')}
                  disabled={processingId === item._id}
                >
                  <X size={20} color={theme.colors.danger} />
                  <Text style={[styles.actionBtnText, { color: theme.colors.danger }]}>Reject</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.actionBtn, styles.approveBtn]}
                  onPress={() => handleAction(item._id, 'Approved')}
                  disabled={processingId === item._id}
                >
                  {processingId === item._id ? (
                    <ActivityIndicator size="small" color={theme.colors.secondary} />
                  ) : (
                    <>
                      <Check size={20} color={theme.colors.secondary} />
                      <Text style={[styles.actionBtnText, { color: theme.colors.secondary }]}>Approve</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    backgroundColor: theme.colors.card,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: theme.colors.text,
  },
  headerSubTitle: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  scrollContent: {
    padding: theme.spacing.lg,
  },
  summaryCard: {
    flexDirection: 'row',
    backgroundColor: theme.colors.card,
    borderRadius: 20,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryCount: {
    fontSize: 24,
    fontWeight: '800',
    color: theme.colors.primary,
  },
  summaryLabel: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    fontWeight: '600',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  expenseCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 16,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.md,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.sm,
  },
  avatarText: {
    color: theme.colors.primary,
    fontWeight: '700',
    fontSize: 16,
  },
  userName: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.colors.text,
  },
  userEmail: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  amount: {
    fontSize: 18,
    fontWeight: '800',
    color: theme.colors.text,
  },
  cardDetails: {
    flexDirection: 'row',
    marginBottom: theme.spacing.lg,
    gap: 16,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailText: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
  },
  rejectBtn: {
    borderColor: theme.colors.danger + '30',
    backgroundColor: theme.colors.danger + '08',
  },
  approveBtn: {
    borderColor: theme.colors.secondary + '30',
    backgroundColor: theme.colors.secondary + '08',
  },
  actionBtnText: {
    fontWeight: '700',
    fontSize: 14,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 60,
  },
  emptyText: {
    marginTop: 12,
    color: theme.colors.textSecondary,
    fontSize: 15,
    fontWeight: '500',
  },
});

export default ManagerScreen;
