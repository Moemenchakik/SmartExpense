import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  RefreshControl,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '../theme/theme';
import {
  Plus,
  Wallet,
  Clock,
  CheckCircle2,
  Bell,
  User as UserIcon,
  LogOut,
  X,
  CreditCard,
  TrendingUp,
  Receipt
} from 'lucide-react-native';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import { Expense } from '../types';
import { PieChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';

const screenWidth = Dimensions.get('window').width;

const StatCard = ({ title, amount, icon: Icon, color, isMain }: any) => (
  <View style={[
    styles.statCard, 
    isMain && styles.mainStatCard,
    !isMain && { borderColor: color + '20' }
  ]}>
    <View style={[styles.iconContainer, { backgroundColor: isMain ? 'rgba(255,255,255,0.2)' : color + '10' }]}>
      <Icon size={20} color={isMain ? '#FFF' : color} />
    </View>
    <View style={styles.statInfo}>
      <Text style={[styles.statTitle, isMain && { color: 'rgba(255,255,255,0.8)' }]}>{title}</Text>
      <Text style={[styles.statAmount, isMain && { color: '#FFF' }]}>${amount}</Text>
    </View>
  </View>
);

const DashboardScreen = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();
  const { user, logout, token } = useAuth();
  const [profileVisible, setProfileVisible] = useState(false);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0 });
  const [chartData, setChartData] = useState<any[]>([]);

  const fetchExpenses = useCallback(async () => {
    if (!token) {
      setLoading(false);
      setRefreshing(false);
      return;
    }
    try {
      const response = await api.get('/expenses/me');
      const data: Expense[] = response.data;
      setExpenses(data);

      const total = data.reduce((acc: number, curr: Expense) => acc + curr.amount, 0);
      const pending = data
        .filter((e: Expense) => e.status === 'Pending')
        .reduce((acc: number, curr: Expense) => acc + curr.amount, 0);
      const approved = data
        .filter((e: Expense) => e.status === 'Approved')
        .reduce((acc: number, curr: Expense) => acc + curr.amount, 0);

      setStats({ total, pending, approved });

      const categories = ['Travel', 'Food', 'Supplies', 'Utilities', 'Other'];
      const colors = ['#6366F1', '#10B981', '#F59E0B', '#F43F5E', '#94A3B8'];
      const formattedChartData = categories.map((cat, index) => {
        const catTotal = data
          .filter((e: Expense) => e.category === cat)
          .reduce((acc: number, curr: Expense) => acc + curr.amount, 0);
        return {
          name: cat,
          population: catTotal,
          color: colors[index],
          legendFontColor: '#64748B',
          legendFontSize: 12,
        };
      }).filter(item => item.population > 0);

      setChartData(formattedChartData);
    } catch (error: any) {
      if (error.response?.status === 401) logout();
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token, logout]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchExpenses();
  }, [fetchExpenses]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {/* Premium Header */}
      <View style={[styles.headerContainer, { paddingTop: Math.max(insets.top, 16) }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setProfileVisible(true)} style={styles.userInfoHeader}>
            <View style={styles.avatarGradient}>
              <Text style={styles.avatarText}>{user?.name?.[0] || 'U'}</Text>
            </View>
            <View>
              <Text style={styles.greetingText}>Welcome back,</Text>
              <Text style={styles.nameText}>{user?.name || 'User'}</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.notifBtn}>
            <Bell size={22} color={theme.colors.text} />
            <View style={styles.activeNotifDot} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.primary} />
        }
      >
        {/* Main Balance Card */}
        <View style={styles.mainCard}>
          <View style={styles.mainCardContent}>
            <View>
              <Text style={styles.mainCardLabel}>Total Expenses</Text>
              <Text style={styles.mainCardAmount}>${stats.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</Text>
            </View>
            <TouchableOpacity style={styles.mainCardIcon}>
              <TrendingUp size={24} color="#FFF" />
            </TouchableOpacity>
          </View>
          <View style={styles.mainCardStats}>
            <View style={styles.miniStat}>
              <Clock size={14} color="rgba(255,255,255,0.7)" />
              <Text style={styles.miniStatText}>${stats.pending.toLocaleString()} Pending</Text>
            </View>
            <View style={styles.miniStatDivider} />
            <View style={styles.miniStat}>
              <CheckCircle2 size={14} color="rgba(255,255,255,0.7)" />
              <Text style={styles.miniStatText}>${stats.approved.toLocaleString()} Approved</Text>
            </View>
          </View>
        </View>

        {/* Analytics Section */}
        {!loading && chartData.length > 0 && (
          <View style={styles.analyticsSection}>
            <Text style={styles.sectionTitle}>Spending Insights</Text>
            <View style={styles.chartBox}>
              <PieChart
                data={chartData}
                width={screenWidth - 64}
                height={160}
                chartConfig={{ color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})` }}
                accessor={"population"}
                backgroundColor={"transparent"}
                paddingLeft={"0"}
                center={[10, 0]}
                absolute
              />
            </View>
          </View>
        )}

        {/* Recent Transactions */}
        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <TouchableOpacity>
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 40 }} />
        ) : expenses.length === 0 ? (
          <View style={styles.emptyCard}>
            <Receipt size={40} color={theme.colors.textMuted} />
            <Text style={styles.emptyCardText}>No expenses logged yet</Text>
          </View>
        ) : (
          expenses.map((item: any) => (
            <TouchableOpacity key={item._id} style={styles.expenseCard}>
              <View style={styles.expenseIconContainer}>
                <View style={[styles.categoryCircle, { backgroundColor: theme.colors.primaryLight }]}>
                  <CreditCard size={20} color={theme.colors.primary} />
                </View>
              </View>
              <View style={styles.expenseInfo}>
                <Text style={styles.merchantText} numberOfLines={1}>{item.merchant}</Text>
                <Text style={styles.dateText}>
                  {new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} • {item.category}
                </Text>
              </View>
              <View style={styles.expenseRight}>
                <Text style={styles.amountText}>${item.amount.toFixed(2)}</Text>
                <View style={[
                  styles.statusTag,
                  { backgroundColor: 
                      item.status === 'Approved' ? theme.colors.success + '15' : 
                      item.status === 'Pending' ? theme.colors.warning + '15' : 
                      theme.colors.danger + '15' 
                  }
                ]}>
                  <Text style={[
                    styles.statusTagText,
                    { color: 
                        item.status === 'Approved' ? theme.colors.success : 
                        item.status === 'Pending' ? theme.colors.warning : 
                        theme.colors.danger 
                    }
                  ]}>{item.status}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Modern Floating Button */}
      <TouchableOpacity 
        style={styles.floatingAction}
        onPress={() => navigation.navigate('AddExpense')}
      >
        <View style={styles.fabGradient}>
          <Plus size={30} color="#FFF" />
        </View>
      </TouchableOpacity>

      {/* Profile Modal - Glass Effect */}
      <Modal visible={profileVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <TouchableOpacity style={styles.modalCloseArea} onPress={() => setProfileVisible(false)} />
          <View style={styles.modernModal}>
            <View style={styles.modalIndicator} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>My Profile</Text>
              <TouchableOpacity onPress={() => setProfileVisible(false)}>
                <X size={24} color={theme.colors.text} />
              </TouchableOpacity>
            </View>
            
            <View style={styles.profileHero}>
              <View style={styles.profileAvatarLarge}>
                <Text style={styles.avatarTextLarge}>{user?.name?.[0] || 'U'}</Text>
              </View>
              <Text style={styles.profileNameLarge}>{user?.name || 'User'}</Text>
              <Text style={styles.profileEmailLarge}>{user?.email || 'N/A'}</Text>
              <View style={styles.roleChip}>
                <Text style={styles.roleChipText}>{user?.role || 'Employee'}</Text>
              </View>
            </View>

            <View style={styles.menuList}>
              <TouchableOpacity style={styles.menuLink}>
                <UserIcon size={20} color={theme.colors.text} />
                <Text style={styles.menuLinkText}>Account Settings</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.menuLink, styles.logoutLink]} onPress={logout}>
                <LogOut size={20} color={theme.colors.danger} />
                <Text style={[styles.menuLinkText, { color: theme.colors.danger }]}>Sign Out</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  safeHeader: {
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
  },
  userInfoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarGradient: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    ...theme.shadows.soft,
  },
  avatarText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '700',
  },
  greetingText: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  nameText: {
    fontSize: 18,
    fontWeight: '800',
    color: theme.colors.text,
  },
  notifBtn: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  activeNotifDot: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.danger,
    borderWidth: 1.5,
    borderColor: '#FFF',
  },
  scrollContent: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.sm,
  },
  mainCard: {
    backgroundColor: theme.colors.primary,
    borderRadius: 32,
    padding: theme.spacing.xl,
    marginBottom: theme.spacing.xl,
    ...theme.shadows.medium,
  },
  mainCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  mainCardLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  mainCardAmount: {
    color: '#FFF',
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  mainCardIcon: {
    width: 56,
    height: 56,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mainCardStats: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 12,
    borderRadius: 18,
  },
  miniStat: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  miniStatText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12,
    fontWeight: '700',
  },
  miniStatDivider: {
    width: 1,
    height: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  analyticsSection: {
    marginBottom: theme.spacing.xl,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  chartBox: {
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.soft,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  viewAllText: {
    color: theme.colors.primary,
    fontWeight: '700',
    fontSize: 14,
  },
  expenseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 22,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  expenseIconContainer: {
    marginRight: 16,
  },
  categoryCircle: {
    width: 52,
    height: 52,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  expenseInfo: {
    flex: 1,
  },
  merchantText: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 2,
  },
  dateText: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  expenseRight: {
    alignItems: 'flex-end',
  },
  amountText: {
    fontSize: 16,
    fontWeight: '800',
    color: theme.colors.text,
    marginBottom: 4,
  },
  statusTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  statusTagText: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  emptyCard: {
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderStyle: 'dashed',
  },
  emptyCardText: {
    marginTop: 12,
    color: theme.colors.textMuted,
    fontSize: 15,
    fontWeight: '600',
  },
  floatingAction: {
    position: 'absolute',
    bottom: 30,
    right: 24,
    ...theme.shadows.medium,
  },
  fabGradient: {
    width: 68,
    height: 68,
    borderRadius: 24,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    justifyContent: 'flex-end',
  },
  modalCloseArea: {
    flex: 1,
  },
  modernModal: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: theme.spacing.lg,
    paddingBottom: 40,
  },
  modalIndicator: {
    width: 40,
    height: 5,
    backgroundColor: theme.colors.border,
    borderRadius: 10,
    alignSelf: 'center',
    marginBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: theme.colors.text,
  },
  profileHero: {
    alignItems: 'center',
    marginBottom: 32,
  },
  profileAvatarLarge: {
    width: 100,
    height: 100,
    borderRadius: 36,
    backgroundColor: theme.colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    ...theme.shadows.soft,
  },
  avatarTextLarge: {
    fontSize: 40,
    fontWeight: '800',
    color: theme.colors.primary,
  },
  profileNameLarge: {
    fontSize: 24,
    fontWeight: '800',
    color: theme.colors.text,
    marginBottom: 4,
  },
  profileEmailLarge: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 12,
  },
  roleChip: {
    backgroundColor: theme.colors.primary + '10',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 12,
  },
  roleChipText: {
    color: theme.colors.primary,
    fontWeight: '800',
    fontSize: 12,
    textTransform: 'uppercase',
  },
  menuList: {
    backgroundColor: theme.colors.background,
    borderRadius: 24,
    padding: 8,
  },
  menuLink: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
  },
  menuLinkText: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text,
    marginLeft: 12,
  },
  logoutLink: {
    marginTop: 4,
  },
  statCard: {
    // legacy support or future use
  },
  mainStatCard: {},
  statInfo: {},
  statTitle: {},
  statAmount: {},
  iconContainer: {}
});

export default DashboardScreen;
