// src/screens/AdminDashboard.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { 
  getAppBalance, 
  getWithdrawalRequests, 
  updateWithdrawalRequest,
  getAllUsers 
} from '../utils/userStorage';

const AdminDashboard = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [balance, setBalance] = useState(null);
  const [withdrawalRequests, setWithdrawalRequests] = useState([]);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [balanceData, requests, usersData] = await Promise.all([
      getAppBalance(),
      getWithdrawalRequests(),
      getAllUsers()
    ]);
    
    setBalance(balanceData);
    setWithdrawalRequests(requests);
    setUsers(usersData);
  };

  const handleWithdrawalAction = async (requestId, action) => {
    if (action === 'approve') {
      Alert.alert(
        'Approve Withdrawal',
        'This withdrawal request has been approved (demo).',
        [{ text: 'OK' }]
      );
    } else {
      Alert.alert(
        'Reject Withdrawal',
        'This withdrawal request has been rejected (demo).',
        [{ text: 'OK' }]
      );
    }
    
    // Reload to show updated data
    await loadData();
  };

  const handleLogout = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'Welcome' }],
    });
  };

  const renderOverview = () => (
    <View style={styles.tabContent}>
      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>₱{balance?.totalRevenue?.toLocaleString()}</Text>
          <Text style={styles.statLabel}>Total Revenue</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>₱{balance?.availableBalance?.toLocaleString()}</Text>
          <Text style={styles.statLabel}>Available Balance</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{balance?.totalUsers}</Text>
          <Text style={styles.statLabel}>Total Users</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>₱{balance?.monthlyRevenue?.toLocaleString()}</Text>
          <Text style={styles.statLabel}>Monthly Revenue</Text>
        </View>
      </View>

      {/* Quick Stats */}
      <View style={styles.quickStats}>
        <View style={styles.quickStat}>
          <Ionicons name="people-outline" size={24} color="#3182ce" />
          <View style={styles.quickStatInfo}>
            <Text style={styles.quickStatValue}>
              {users.filter(u => u.userType === 'customer').length}
            </Text>
            <Text style={styles.quickStatLabel}>Customers</Text>
          </View>
        </View>
        <View style={styles.quickStat}>
          <Ionicons name="construct-outline" size={24} color="#3182ce" />
          <View style={styles.quickStatInfo}>
            <Text style={styles.quickStatValue}>
              {users.filter(u => u.userType === 'repairer').length}
            </Text>
            <Text style={styles.quickStatLabel}>Repairers</Text>
          </View>
        </View>
        <View style={styles.quickStat}>
          <Ionicons name="cash-outline" size={24} color="#3182ce" />
          <View style={styles.quickStatInfo}>
            <Text style={styles.quickStatValue}>
              {withdrawalRequests.filter(req => req.status === 'pending').length}
            </Text>
            <Text style={styles.quickStatLabel}>Pending Withdrawals</Text>
          </View>
        </View>
      </View>
    </View>
  );

  const renderWithdrawals = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Withdrawal Requests</Text>
      
      {withdrawalRequests
        .filter(req => req.status === 'pending')
        .map(request => (
          <View key={request.id} style={styles.withdrawalCard}>
            <View style={styles.withdrawalHeader}>
              <Text style={styles.repairerName}>{request.repairerName}</Text>
              <Text style={styles.amount}>${request.amount}</Text>
            </View>
            <Text style={styles.withdrawalMethod}>{request.method} • {request.accountInfo}</Text>
            <Text style={styles.requestDate}>
              Requested: {new Date(request.createdAt).toLocaleDateString()}
            </Text>
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[styles.actionButton, styles.approveButton]}
                onPress={() => handleWithdrawalAction(request.id, 'approve')}
              >
                <Text style={styles.actionButtonText}>Approve</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.rejectButton]}
                onPress={() => handleWithdrawalAction(request.id, 'reject')}
              >
                <Text style={styles.actionButtonText}>Reject</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
    </View>
  );

  const renderUsers = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Registered Users</Text>
      
      {users.map(user => (
        <View key={user.id} style={styles.userCard}>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user.name}</Text>
            <Text style={styles.userEmail}>{user.email}</Text>
            <Text style={styles.userMeta}>
              Joined: {new Date(user.joinDate).toLocaleDateString()}
              {user.totalBookings && ` • ${user.totalBookings} bookings`}
              {user.totalJobs && ` • ${user.totalJobs} jobs`}
              {user.rating && ` • ⭐ ${user.rating}`}
            </Text>
          </View>
          <View style={[
            styles.userTypeBadge,
            { backgroundColor: user.userType === 'customer' ? '#e0f2fe' : '#f0fdf4' }
          ]}>
            <Text style={[
              styles.userTypeText,
              { color: user.userType === 'customer' ? '#0369a1' : '#166534' }
            ]}>
              {user.userType}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Admin Dashboard</Text>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        {['overview', 'withdrawals', 'users'].map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.activeTab]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Content */}
      <ScrollView style={styles.content}>
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'withdrawals' && renderWithdrawals()}
        {activeTab === 'users' && renderUsers()}
        
        {/* Demo Notice */}
        <View style={styles.demoNotice}>
          <Text style={styles.demoNoticeText}>
            💡 This is a demo admin panel with sample data
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#1a365d',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#1a365d',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  logoutButton: {
    padding: 8,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#2d3748',
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 3,
    borderBottomColor: '#3182ce',
  },
  tabText: {
    color: '#cbd5e0',
    fontWeight: '600',
  },
  activeTabText: {
    color: '#fff',
  },
  content: {
    flex: 1,
    backgroundColor: '#f7fafc',
  },
  tabContent: {
    padding: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statCard: {
    width: '48%',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2d3748',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#718096',
  },
  quickStats: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  quickStat: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  quickStatInfo: {
    marginLeft: 12,
  },
  quickStatValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2d3748',
  },
  quickStatLabel: {
    fontSize: 14,
    color: '#64748b',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 16,
  },
  withdrawalCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  withdrawalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  repairerName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  amount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#059669',
  },
  withdrawalMethod: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 4,
  },
  requestDate: {
    fontSize: 12,
    color: '#94a3b8',
    marginBottom: 12,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  approveButton: {
    backgroundColor: '#10b981',
  },
  rejectButton: {
    backgroundColor: '#ef4444',
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  userCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  userEmail: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 2,
  },
  userMeta: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 4,
  },
  userTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  userTypeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  demoNotice: {
    backgroundColor: '#fef3c7',
    margin: 20,
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#d97706',
  },
  demoNoticeText: {
    color: '#92400e',
    textAlign: 'center',
    fontWeight: '500',
  },
});

export default AdminDashboard;