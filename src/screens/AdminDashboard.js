// src/screens/AdminDashboard.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Dimensions,
  Alert,
  ActivityIndicator,
  RefreshControl,
  FlatList,
  Modal,
  TextInput,
  StatusBar
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

// Responsive sizing functions
const responsiveWidth = (percentage) => (width * percentage) / 100;
const responsiveHeight = (percentage) => (height * percentage) / 100;
const responsiveFontSize = (baseSize) => {
  const scale = Math.min(width, height) / 375;
  return Math.round(baseSize * Math.min(scale, 1.2)); // Limit scaling
};

const AdminDashboard = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    totalUsers: 12,
    totalRepairers: 8,
    totalBookings: 45,
    totalRevenue: 12500,
    pendingBookings: 5,
    completedBookings: 32
  });
  const [recentActivities, setRecentActivities] = useState([
    {
      id: '1',
      type: 'user_registration',
      title: 'New User Registered',
      description: 'John Doe joined FixMate',
      timestamp: new Date().toISOString(),
      icon: 'person-add',
      color: '#10B981'
    },
    {
      id: '2',
      type: 'repairer_registration',
      title: 'New Repairer Joined',
      description: 'Mike Johnson is now available',
      timestamp: new Date().toISOString(),
      icon: 'construct',
      color: '#3B82F6'
    },
    {
      id: '3',
      type: 'new_booking',
      title: 'New Service Booking',
      description: 'Sarah booked AC Repair',
      timestamp: new Date().toISOString(),
      icon: 'calendar',
      color: '#F59E0B'
    }
  ]);
  const [userManagementModal, setUserManagementModal] = useState(false);
  const [selectedUserType, setSelectedUserType] = useState('customers');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      // Simulate API call
      setTimeout(() => {
        setLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      Alert.alert('Error', 'Failed to load dashboard data');
      setLoading(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
    setTimeout(() => setRefreshing(false), 1000);
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem('userSession');
              navigation.reset({
                index: 0,
                routes: [{ name: 'Welcome' }],
              });
            } catch (error) {
              console.error('Logout error:', error);
            }
          }
        }
      ]
    );
  };

  // Stat Card Component
  const StatCard = ({ title, value, icon, color, onPress }) => (
    <TouchableOpacity 
      style={[styles.statCard, { backgroundColor: color }]}
      onPress={onPress}
    >
      <View style={styles.statIconContainer}>
        <Ionicons name={icon} size={responsiveFontSize(20)} color="#fff" />
      </View>
      <View style={styles.statContent}>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statTitle}>{title}</Text>
      </View>
    </TouchableOpacity>
  );

  // Activity Item Component
  const ActivityItem = ({ item }) => (
    <View style={styles.activityItem}>
      <View style={[styles.activityIcon, { backgroundColor: item.color }]}>
        <Ionicons name={item.icon} size={responsiveFontSize(14)} color="#fff" />
      </View>
      <View style={styles.activityContent}>
        <Text style={styles.activityTitle}>{item.title}</Text>
        <Text style={styles.activityDescription}>{item.description}</Text>
        <Text style={styles.activityTime}>
          {new Date(item.timestamp).toLocaleTimeString()}
        </Text>
      </View>
    </View>
  );

  // Quick Action Component
  const QuickActionButton = ({ title, icon, color, onPress }) => (
    <TouchableOpacity style={styles.quickAction} onPress={onPress}>
      <View style={[styles.quickActionIcon, { backgroundColor: color }]}>
        <Ionicons name={icon} size={responsiveFontSize(18)} color="#fff" />
      </View>
      <Text style={styles.quickActionText}>{title}</Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar backgroundColor="#1A365D" barStyle="light-content" />
        <ActivityIndicator size="large" color="#3182CE" />
        <Text style={styles.loadingText}>Loading Dashboard...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#1A365D" barStyle="light-content" />
      
      {/* Fixed Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Admin Dashboard</Text>
          <Text style={styles.headerSubtitle}>FixMate Management System</Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={responsiveFontSize(18)} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Scrollable Content */}
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Stats Overview - FIXED GRID LAYOUT */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Overview</Text>
          <View style={styles.statsContainer}>
            {/* Row 1 */}
            <View style={styles.statsRow}>
              <StatCard
                title="Total Users"
                value={stats.totalUsers}
                icon="people"
                color="#10B981"
                onPress={() => setUserManagementModal(true)}
              />
              <StatCard
                title="Total Repairers"
                value={stats.totalRepairers}
                icon="construct"
                color="#3B82F6"
                onPress={() => setUserManagementModal(true)}
              />
            </View>
            {/* Row 2 */}
            <View style={styles.statsRow}>
              <StatCard
                title="Total Bookings"
                value={stats.totalBookings}
                icon="calendar"
                color="#F59E0B"
                onPress={() => navigation.navigate('BookingManagement')}
              />
              <StatCard
                title="Pending Bookings"
                value={stats.pendingBookings}
                icon="time"
                color="#EF4444"
                onPress={() => navigation.navigate('BookingManagement')}
              />
            </View>
            {/* Row 3 */}
            <View style={styles.statsRow}>
              <StatCard
                title="Completed"
                value={stats.completedBookings}
                icon="checkmark-done"
                color="#8B5CF6"
                onPress={() => navigation.navigate('BookingManagement')}
              />
              <StatCard
                title="Total Revenue"
                value={`₱${stats.totalRevenue.toLocaleString()}`}
                icon="cash"
                color="#06B6D4"
                onPress={() => navigation.navigate('RevenueReports')}
              />
            </View>
          </View>
        </View>

        {/* Quick Actions - FIXED GRID LAYOUT */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsContainer}>
            <View style={styles.quickActionsRow}>
              <QuickActionButton
                title="Manage Users"
                icon="people"
                color="#10B981"
                onPress={() => setUserManagementModal(true)}
              />
              <QuickActionButton
                title="Bookings"
                icon="calendar"
                color="#3B82F6"
                onPress={() => navigation.navigate('BookingManagement')}
              />
            </View>
            <View style={styles.quickActionsRow}>
              <QuickActionButton
                title="Revenue"
                icon="cash"
                color="#F59E0B"
                onPress={() => navigation.navigate('RevenueReports')}
              />
              <QuickActionButton
                title="Settings"
                icon="settings"
                color="#8B5CF6"
                onPress={() => navigation.navigate('AdminSettings')}
              />
            </View>
          </View>
        </View>

        {/* Recent Activities */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Activities</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.activitiesList}>
            {recentActivities.length > 0 ? (
              recentActivities.map((activity) => (
                <ActivityItem key={activity.id} item={activity} />
              ))
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="time" size={responsiveFontSize(32)} color="#CBD5E0" />
                <Text style={styles.emptyStateText}>No recent activities</Text>
              </View>
            )}
          </View>
        </View>

        {/* System Status */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>System Status</Text>
          <View style={styles.systemStatus}>
            <View style={styles.statusItem}>
              <View style={[styles.statusIndicator, { backgroundColor: '#10B981' }]} />
              <Text style={styles.statusText}>API: Operational</Text>
            </View>
            <View style={styles.statusItem}>
              <View style={[styles.statusIndicator, { backgroundColor: '#10B981' }]} />
              <Text style={styles.statusText}>Database: Connected</Text>
            </View>
            <View style={styles.statusItem}>
              <View style={[styles.statusIndicator, { backgroundColor: '#10B981' }]} />
              <Text style={styles.statusText}>Storage: Normal</Text>
            </View>
          </View>
        </View>

        {/* Bottom Padding */}
        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* User Management Modal */}
      <Modal
        visible={userManagementModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setUserManagementModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>User Management</Text>
              <TouchableOpacity onPress={() => setUserManagementModal(false)}>
                <Ionicons name="close" size={responsiveFontSize(20)} color="#374151" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.tabContainer}>
              <TouchableOpacity 
                style={[styles.tab, selectedUserType === 'customers' && styles.activeTab]}
                onPress={() => setSelectedUserType('customers')}
              >
                <Text style={[styles.tabText, selectedUserType === 'customers' && styles.activeTabText]}>
                  Customers ({stats.totalUsers})
                </Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.tab, selectedUserType === 'repairers' && styles.activeTab]}
                onPress={() => setSelectedUserType('repairers')}
              >
                <Text style={[styles.tabText, selectedUserType === 'repairers' && styles.activeTabText]}>
                  Repairers ({stats.totalRepairers})
                </Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.modalBody}>
              <Text style={styles.modalMessage}>
                {selectedUserType === 'customers' 
                  ? `Manage ${stats.totalUsers} customer accounts`
                  : `Manage ${stats.totalRepairers} repairer accounts`
                }
              </Text>
              
              <View style={styles.modalActions}>
                <TouchableOpacity 
                  style={[styles.modalButton, styles.secondaryButton]}
                  onPress={() => setUserManagementModal(false)}
                >
                  <Text style={styles.secondaryButtonText}>Close</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.modalButton, styles.primaryButton]}
                  onPress={() => {
                    setUserManagementModal(false);
                    // navigation.navigate('UserManagement', { userType: selectedUserType });
                  }}
                >
                  <Text style={styles.primaryButtonText}>Manage</Text>
                </TouchableOpacity>
              </View>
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
    backgroundColor: '#F7FAFC',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F7FAFC',
  },
  loadingText: {
    marginTop: responsiveHeight(1),
    fontSize: responsiveFontSize(14),
    color: '#4A5568',
  },
  header: {
    backgroundColor: '#1A365D',
    paddingTop: responsiveHeight(6),
    paddingBottom: responsiveHeight(1.5),
    paddingHorizontal: responsiveWidth(4),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: responsiveFontSize(18),
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: responsiveFontSize(11),
    color: '#CBD5E0',
    marginTop: responsiveHeight(0.3),
  },
  logoutButton: {
    padding: responsiveWidth(2),
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: responsiveHeight(1),
    paddingBottom: responsiveHeight(2),
  },
  section: {
    marginBottom: responsiveHeight(2),
    paddingHorizontal: responsiveWidth(4),
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: responsiveHeight(1),
  },
  sectionTitle: {
    fontSize: responsiveFontSize(16),
    fontWeight: 'bold',
    color: '#2D3748',
    marginBottom: responsiveHeight(1.5),
  },
  seeAllText: {
    fontSize: responsiveFontSize(12),
    color: '#3182CE',
    fontWeight: '600',
  },
  // FIXED: Stats Grid Layout
  statsContainer: {
    gap: responsiveHeight(1),
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: responsiveWidth(3),
  },
  statCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: responsiveWidth(3.5),
    borderRadius: responsiveWidth(3),
    minHeight: responsiveHeight(8),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statIconContainer: {
    marginRight: responsiveWidth(2.5),
  },
  statContent: {
    flex: 1,
  },
  statValue: {
    fontSize: responsiveFontSize(18),
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: responsiveHeight(0.5),
  },
  statTitle: {
    fontSize: responsiveFontSize(11),
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600',
  },
  // FIXED: Quick Actions Grid Layout
  quickActionsContainer: {
    gap: responsiveHeight(1.5),
  },
  quickActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: responsiveWidth(3),
  },
  quickAction: {
    flex: 1,
    alignItems: 'center',
    padding: responsiveWidth(3.5),
    backgroundColor: '#fff',
    borderRadius: responsiveWidth(3),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
    minHeight: responsiveHeight(10),
    justifyContent: 'center',
  },
  quickActionIcon: {
    width: responsiveWidth(12),
    height: responsiveWidth(12),
    borderRadius: responsiveWidth(6),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: responsiveHeight(1),
  },
  quickActionText: {
    fontSize: responsiveFontSize(12),
    fontWeight: '600',
    color: '#4A5568',
    textAlign: 'center',
  },
  activitiesList: {
    backgroundColor: '#fff',
    borderRadius: responsiveWidth(3),
    padding: responsiveWidth(3.5),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: responsiveHeight(1.2),
    borderBottomWidth: 1,
    borderBottomColor: '#F7FAFC',
  },
  activityIcon: {
    width: responsiveWidth(8),
    height: responsiveWidth(8),
    borderRadius: responsiveWidth(4),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: responsiveWidth(3),
    marginTop: responsiveHeight(0.3),
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: responsiveFontSize(13),
    fontWeight: '600',
    color: '#2D3748',
    marginBottom: responsiveHeight(0.3),
  },
  activityDescription: {
    fontSize: responsiveFontSize(11),
    color: '#718096',
    marginBottom: responsiveHeight(0.3),
  },
  activityTime: {
    fontSize: responsiveFontSize(10),
    color: '#A0AEC0',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: responsiveHeight(3),
  },
  emptyStateText: {
    fontSize: responsiveFontSize(12),
    color: '#A0AEC0',
    marginTop: responsiveHeight(0.8),
  },
  systemStatus: {
    backgroundColor: '#fff',
    borderRadius: responsiveWidth(3),
    padding: responsiveWidth(3.5),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: responsiveHeight(0.8),
  },
  statusIndicator: {
    width: responsiveWidth(2.5),
    height: responsiveWidth(2.5),
    borderRadius: responsiveWidth(1.25),
    marginRight: responsiveWidth(3),
  },
  statusText: {
    fontSize: responsiveFontSize(12),
    color: '#4A5568',
  },
  bottomPadding: {
    height: responsiveHeight(2),
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: responsiveWidth(4),
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: responsiveWidth(3),
    width: '100%',
    maxWidth: responsiveWidth(85),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: responsiveWidth(4),
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  modalTitle: {
    fontSize: responsiveFontSize(16),
    fontWeight: 'bold',
    color: '#2D3748',
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: responsiveWidth(4),
    paddingTop: responsiveWidth(2),
  },
  tab: {
    flex: 1,
    paddingVertical: responsiveHeight(1.2),
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#3182CE',
  },
  tabText: {
    fontSize: responsiveFontSize(12),
    color: '#718096',
    fontWeight: '600',
  },
  activeTabText: {
    color: '#3182CE',
  },
  modalBody: {
    padding: responsiveWidth(4),
  },
  modalMessage: {
    fontSize: responsiveFontSize(12),
    color: '#4A5568',
    textAlign: 'center',
    marginBottom: responsiveHeight(2),
    lineHeight: responsiveHeight(1.8),
  },
  modalActions: {
    flexDirection: 'row',
    gap: responsiveWidth(2.5),
  },
  modalButton: {
    flex: 1,
    paddingVertical: responsiveHeight(1.2),
    borderRadius: responsiveWidth(1.5),
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#3182CE',
  },
  secondaryButton: {
    backgroundColor: '#E2E8F0',
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: responsiveFontSize(12),
    fontWeight: '600',
  },
  secondaryButtonText: {
    color: '#4A5568',
    fontSize: responsiveFontSize(12),
    fontWeight: '600',
  },
});

export default AdminDashboard;