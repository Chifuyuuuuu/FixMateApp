// src/screens/repairer/EarningsScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Dimensions,
  ScrollView,
  Alert,
  Modal,
  TextInput,
  RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

const EarningsScreen = ({ navigation }) => {
  const [earningsData, setEarningsData] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('all'); // all, week, month, year
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [showTransactionDetails, setShowTransactionDetails] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  // Filter options
  const filterOptions = [
    { id: 'all', label: 'All Time' },
    { id: 'week', label: 'This Week' },
    { id: 'month', label: 'This Month' },
    { id: 'year', label: 'This Year' },
  ];

  useEffect(() => {
    loadEarningsData();
  }, [selectedFilter]);

  const loadEarningsData = async () => {
    try {
      setLoading(true);
      
      // Load repairer profile to get current balance
      const repairerProfile = await AsyncStorage.getItem('repairerProfile');
      const userDataString = await AsyncStorage.getItem('userData');
      
      let currentBalance = '₱0.00';
      let repairerName = 'Repairer';
      
      if (repairerProfile) {
        const profile = JSON.parse(repairerProfile);
        currentBalance = profile.balance || '₱0.00';
        repairerName = profile.name || 'Repairer';
      } else if (userDataString) {
        const userData = JSON.parse(userDataString);
        currentBalance = userData.balance || '₱0.00';
        repairerName = userData.name || 'Repairer';
      }

      // Load completed jobs to calculate earnings
      const completedJobsData = await AsyncStorage.getItem('completedJobs');
      let completedJobs = [];
      
      if (completedJobsData) {
        completedJobs = JSON.parse(completedJobsData);
      }

      // Load transactions from AsyncStorage
      const transactionsData = await AsyncStorage.getItem('repairerTransactions');
      let allTransactions = [];
      
      if (transactionsData) {
        allTransactions = JSON.parse(transactionsData);
      } else {
        // Create sample transactions if none exist
        allTransactions = generateSampleTransactions();
        await AsyncStorage.setItem('repairerTransactions', JSON.stringify(allTransactions));
      }

      // Filter transactions based on selected time period
      const filteredTransactions = filterTransactionsByPeriod(allTransactions, selectedFilter);

      // Calculate earnings statistics
      const earningsStats = calculateEarningsStats(filteredTransactions, completedJobs);

      setEarningsData({
        currentBalance,
        repairerName,
        ...earningsStats
      });

      setTransactions(filteredTransactions);

    } catch (error) {
      console.error('Error loading earnings data:', error);
      Alert.alert('Error', 'Failed to load earnings data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const generateSampleTransactions = () => {
    const sampleTransactions = [
      {
        id: '1',
        type: 'earning',
        amount: 500,
        description: 'Washing Machine Repair',
        customer: 'Maria Clara',
        date: new Date('2024-01-15').toISOString(),
        status: 'completed',
        serviceType: 'Appliances',
        jobId: 'JOB001'
      },
      {
        id: '2',
        type: 'earning',
        amount: 750,
        description: 'Refrigerator Repair',
        customer: 'Juan Dela Cruz',
        date: new Date('2024-01-14').toISOString(),
        status: 'completed',
        serviceType: 'Appliances',
        jobId: 'JOB002'
      },
      {
        id: '3',
        type: 'earning',
        amount: 1200,
        description: 'Air Conditioner Repair',
        customer: 'Ana Santos',
        date: new Date('2024-01-13').toISOString(),
        status: 'completed',
        serviceType: 'Appliances',
        jobId: 'JOB003'
      },
      {
        id: '4',
        type: 'withdrawal',
        amount: -1000,
        description: 'Withdrawal to Bank',
        customer: '',
        date: new Date('2024-01-12').toISOString(),
        status: 'completed',
        serviceType: 'Withdrawal',
        jobId: 'WD001'
      },
      {
        id: '5',
        type: 'earning',
        amount: 800,
        description: 'Smartphone Repair',
        customer: 'Carlos Reyes',
        date: new Date('2024-01-10').toISOString(),
        status: 'completed',
        serviceType: 'Electronics',
        jobId: 'JOB004'
      }
    ];
    return sampleTransactions;
  };

  const filterTransactionsByPeriod = (transactions, period) => {
    const now = new Date();
    let startDate;

    switch (period) {
      case 'week':
        startDate = new Date(now.setDate(now.getDate() - 7));
        break;
      case 'month':
        startDate = new Date(now.setMonth(now.getMonth() - 1));
        break;
      case 'year':
        startDate = new Date(now.setFullYear(now.getFullYear() - 1));
        break;
      default:
        return transactions; // all time
    }

    return transactions.filter(transaction => 
      new Date(transaction.date) >= startDate
    );
  };

  const calculateEarningsStats = (transactions, completedJobs) => {
    const totalEarnings = transactions
      .filter(t => t.type === 'earning')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalWithdrawals = transactions
      .filter(t => t.type === 'withdrawal')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);

    const completedJobsCount = completedJobs.length;

    const averageEarning = completedJobsCount > 0 ? totalEarnings / completedJobsCount : 0;

    return {
      totalEarnings,
      totalWithdrawals,
      completedJobsCount,
      averageEarning
    };
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadEarningsData();
  };

  const handleWithdraw = async () => {
    if (!withdrawAmount || isNaN(withdrawAmount) || parseFloat(withdrawAmount) <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    const amount = parseFloat(withdrawAmount);
    const currentBalance = parseFloat(earningsData.currentBalance.replace('₱', '').replace(',', ''));

    if (amount > currentBalance) {
      Alert.alert('Error', 'Insufficient balance');
      return;
    }

    try {
      // Create withdrawal transaction
      const withdrawalTransaction = {
        id: Date.now().toString(),
        type: 'withdrawal',
        amount: -amount,
        description: 'Withdrawal to Bank',
        customer: '',
        date: new Date().toISOString(),
        status: 'completed',
        serviceType: 'Withdrawal',
        jobId: `WD${Date.now()}`
      };

      // Update transactions
      const updatedTransactions = [withdrawalTransaction, ...transactions];
      setTransactions(updatedTransactions);
      await AsyncStorage.setItem('repairerTransactions', JSON.stringify(updatedTransactions));

      // Update balance in repairer profile
      const newBalance = currentBalance - amount;
      const updatedBalance = `₱${newBalance.toFixed(2)}`;

      const repairerProfile = await AsyncStorage.getItem('repairerProfile');
      if (repairerProfile) {
        const profile = JSON.parse(repairerProfile);
        const updatedProfile = {
          ...profile,
          balance: updatedBalance
        };
        await AsyncStorage.setItem('repairerProfile', JSON.stringify(updatedProfile));
      }

      // Update userData if exists
      const userDataString = await AsyncStorage.getItem('userData');
      if (userDataString) {
        const userData = JSON.parse(userDataString);
        const updatedUserData = {
          ...userData,
          balance: updatedBalance
        };
        await AsyncStorage.setItem('userData', JSON.stringify(updatedUserData));
      }

      // Update local state
      setEarningsData(prev => ({
        ...prev,
        currentBalance: updatedBalance,
        totalWithdrawals: prev.totalWithdrawals + amount
      }));

      Alert.alert('Success', `₱${amount.toFixed(2)} has been withdrawn successfully`);
      setShowWithdrawModal(false);
      setWithdrawAmount('');
    } catch (error) {
      console.error('Error processing withdrawal:', error);
      Alert.alert('Error', 'Failed to process withdrawal');
    }
  };

  const handleTransactionPress = (transaction) => {
    setSelectedTransaction(transaction);
    setShowTransactionDetails(true);
  };

  const formatCurrency = (amount) => {
    return `₱${Math.abs(amount).toFixed(2)}`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-PH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getTransactionIcon = (type) => {
    switch (type) {
      case 'earning':
        return '💰';
      case 'withdrawal':
        return '🏦';
      default:
        return '📊';
    }
  };

  const getTransactionColor = (type) => {
    return type === 'earning' ? '#34C759' : '#FF3B30';
  };

  const renderTransactionItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.transactionCard}
      onPress={() => handleTransactionPress(item)}
    >
      <View style={styles.transactionHeader}>
        <View style={styles.transactionIcon}>
          <Text style={styles.transactionIconText}>{getTransactionIcon(item.type)}</Text>
        </View>
        <View style={styles.transactionInfo}>
          <Text style={styles.transactionDescription}>{item.description}</Text>
          <Text style={styles.transactionCustomer}>
            {item.type === 'earning' ? `Customer: ${item.customer}` : 'Bank Withdrawal'}
          </Text>
          <Text style={styles.transactionDate}>{formatDate(item.date)}</Text>
        </View>
        <View style={styles.transactionAmount}>
          <Text style={[
            styles.amountText,
            { color: getTransactionColor(item.type) }
          ]}>
            {item.type === 'earning' ? '+' : '-'}{formatCurrency(item.amount)}
          </Text>
          <View style={[
            styles.statusBadge,
            { backgroundColor: item.status === 'completed' ? '#34C759' : '#FF9500' }
          ]}>
            <Text style={styles.statusText}>
              {item.status === 'completed' ? 'Completed' : 'Pending'}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderStatsCard = () => (
    <View style={styles.statsCard}>
      <Text style={styles.statsTitle}>Earnings Overview</Text>
      
      <View style={styles.statsGrid}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{formatCurrency(earningsData.totalEarnings)}</Text>
          <Text style={styles.statLabel}>Total Earnings</Text>
        </View>
        
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{formatCurrency(earningsData.totalWithdrawals)}</Text>
          <Text style={styles.statLabel}>Total Withdrawn</Text>
        </View>
        
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{earningsData.completedJobsCount}</Text>
          <Text style={styles.statLabel}>Jobs Completed</Text>
        </View>
        
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{formatCurrency(earningsData.averageEarning)}</Text>
          <Text style={styles.statLabel}>Avg per Job</Text>
        </View>
      </View>
    </View>
  );

  const renderBalanceCard = () => (
    <View style={styles.balanceCard}>
      <View style={styles.balanceInfo}>
        <Text style={styles.balanceLabel}>Available Balance</Text>
        <Text style={styles.balanceAmount}>{earningsData.currentBalance}</Text>
        <Text style={styles.balanceSubtext}>Ready for withdrawal</Text>
      </View>
      
      <TouchableOpacity 
        style={styles.withdrawButton}
        onPress={() => setShowWithdrawModal(true)}
      >
        <Text style={styles.withdrawButtonText}>Withdraw</Text>
      </TouchableOpacity>
    </View>
  );

  const renderFilterButtons = () => (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false}
      style={styles.filterContainer}
    >
      {filterOptions.map((filter) => (
        <TouchableOpacity
          key={filter.id}
          style={[
            styles.filterButton,
            selectedFilter === filter.id && styles.filterButtonActive
          ]}
          onPress={() => setSelectedFilter(filter.id)}
        >
          <Text style={[
            styles.filterButtonText,
            selectedFilter === filter.id && styles.filterButtonTextActive
          ]}>
            {filter.label}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const renderTransactionDetailsModal = () => (
    <Modal
      visible={showTransactionDetails}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowTransactionDetails(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Transaction Details</Text>
            <TouchableOpacity 
              onPress={() => setShowTransactionDetails(false)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          {selectedTransaction && (
            <View style={styles.transactionDetails}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Description</Text>
                <Text style={styles.detailValue}>{selectedTransaction.description}</Text>
              </View>
              
              {selectedTransaction.type === 'earning' && (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Customer</Text>
                  <Text style={styles.detailValue}>{selectedTransaction.customer}</Text>
                </View>
              )}
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Amount</Text>
                <Text style={[
                  styles.detailValue,
                  { color: getTransactionColor(selectedTransaction.type) }
                ]}>
                  {selectedTransaction.type === 'earning' ? '+' : '-'}{formatCurrency(selectedTransaction.amount)}
                </Text>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Date</Text>
                <Text style={styles.detailValue}>{formatDate(selectedTransaction.date)}</Text>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Status</Text>
                <View style={[
                  styles.statusBadge,
                  { backgroundColor: selectedTransaction.status === 'completed' ? '#34C759' : '#FF9500' }
                ]}>
                  <Text style={styles.statusText}>
                    {selectedTransaction.status === 'completed' ? 'Completed' : 'Pending'}
                  </Text>
                </View>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Service Type</Text>
                <Text style={styles.detailValue}>{selectedTransaction.serviceType}</Text>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Job ID</Text>
                <Text style={styles.detailValue}>{selectedTransaction.jobId}</Text>
              </View>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );

  const renderWithdrawModal = () => (
    <Modal
      visible={showWithdrawModal}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowWithdrawModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Withdraw Funds</Text>
          
          <View style={styles.balanceInfoModal}>
            <Text style={styles.balanceLabelModal}>Available Balance:</Text>
            <Text style={styles.balanceAmountModal}>{earningsData?.currentBalance}</Text>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Amount to Withdraw</Text>
            <TextInput
              style={styles.amountInput}
              placeholder="Enter amount"
              placeholderTextColor="#999"
              keyboardType="numeric"
              value={withdrawAmount}
              onChangeText={setWithdrawAmount}
            />
          </View>

          <View style={styles.modalButtons}>
            <TouchableOpacity 
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => {
                setShowWithdrawModal(false);
                setWithdrawAmount('');
              }}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.modalButton, styles.withdrawConfirmButton]}
              onPress={handleWithdraw}
            >
              <Text style={styles.withdrawButtonText}>Withdraw</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading earnings data...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#007AFF']}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.welcomeText}>Earnings Summary</Text>
            <Text style={styles.repairerName}>{earningsData?.repairerName}</Text>
          </View>
        </View>

        {/* Balance Card */}
        {renderBalanceCard()}

        {/* Stats Card */}
        {renderStatsCard()}

        {/* Filter Buttons */}
        {renderFilterButtons()}

        {/* Transactions List */}
        <View style={styles.transactionsSection}>
          <Text style={styles.sectionTitle}>Transaction History</Text>
          {transactions.length > 0 ? (
            <FlatList
              data={transactions}
              keyExtractor={item => item.id}
              renderItem={renderTransactionItem}
              scrollEnabled={false}
              style={styles.transactionsList}
            />
          ) : (
            <View style={styles.noTransactions}>
              <Text style={styles.noTransactionsText}>No transactions found</Text>
              <Text style={styles.noTransactionsSubtext}>
                {selectedFilter !== 'all' ? `No transactions for this ${selectedFilter}` : 'Complete jobs to see earnings'}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Modals */}
      {renderTransactionDetailsModal()}
      {renderWithdrawModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#77A7D6',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: width * 0.05,
    backgroundColor: '#77A7D6',
    borderBottomLeftRadius: width * 0.06,
    borderBottomRightRadius: width * 0.06,
  },
  welcomeText: {
    fontSize: width * 0.04,
    color: '#051766ff',
    marginBottom: height * 0.005,
  },
  repairerName: {
    fontSize: width * 0.06,
    fontWeight: 'bold',
    color: '#051766ff',
  },
  balanceCard: {
    backgroundColor: '#e3f2fd',
    margin: width * 0.05,
    padding: width * 0.05,
    borderRadius: width * 0.04,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  balanceInfo: {
    flex: 1,
  },
  balanceLabel: {
    fontSize: width * 0.035,
    color: '#051766ff',
    marginBottom: height * 0.005,
  },
  balanceAmount: {
    fontSize: width * 0.08,
    fontWeight: 'bold',
    color: '#051766ff',
    marginBottom: height * 0.005,
  },
  balanceSubtext: {
    fontSize: width * 0.03,
    color: '#051766ff',
  },
  withdrawButton: {
    backgroundColor: '#FFBD59',
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.012,
    borderRadius: width * 0.03,
  },
  withdrawButtonText: {
    fontSize: width * 0.035,
    fontWeight: '600',
    color: '#051766ff',
  },
  statsCard: {
    backgroundColor: '#77A7D6',
    margin: width * 0.05,
    padding: width * 0.05,
    borderRadius: width * 0.04,
    shadowColor: '#000000ff',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  statsTitle: {
    fontSize: width * 0.045,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: height * 0.02,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statItem: {
    width: '48%',
    backgroundColor: '#FFBD59',
    padding: width * 0.04,
    borderRadius: width * 0.03,
    marginBottom: height * 0.015,
    alignItems: 'center',
  },
  statValue: {
    fontSize: width * 0.045,
    fontWeight: 'bold',
    color: '#051766ff',
    marginBottom: height * 0.005,
  },
  statLabel: {
    fontSize: width * 0.03,
    color: '#666',
    textAlign: 'center',
  },
  filterContainer: {
    paddingHorizontal: width * 0.05,
    marginBottom: height * 0.02,
  },
  filterButton: {
    backgroundColor: '#91ccf7ff',
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.01,
    borderRadius: width * 0.03,
    marginRight: width * 0.03,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  filterButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  filterButtonText: {
    fontSize: width * 0.035,
    color: '#666',
    fontWeight: '600',
  },
  filterButtonTextActive: {
    color: '#fff',
  },
  transactionsSection: {
    backgroundColor: '#77A7D6',
    margin: width * 0.05,
    padding: width * 0.05,
    borderRadius: width * 0.04,
    shadowColor: '#000000ff',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: width * 0.045,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: height * 0.02,
  },
  transactionsList: {
    marginTop: height * 0.01,
  },
  transactionCard: {
    backgroundColor: '#FFBD59',
    padding: width * 0.04,
    borderRadius: width * 0.03,
    marginBottom: height * 0.015,
    borderLeftWidth: 4,
    borderLeftColor: '#ecaf53ff',
  },
  transactionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  transactionIcon: {
    marginRight: width * 0.04,
  },
  transactionIconText: {
    fontSize: width * 0.06,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: width * 0.038,
    fontWeight: '600',
    color: '#333',
    marginBottom: height * 0.003,
  },
  transactionCustomer: {
    fontSize: width * 0.032,
    color: '#666',
    marginBottom: height * 0.002,
  },
  transactionDate: {
    fontSize: width * 0.03,
    color: '#999',
  },
  transactionAmount: {
    alignItems: 'flex-end',
  },
  amountText: {
    fontSize: width * 0.04,
    fontWeight: 'bold',
    marginBottom: height * 0.005,
  },
  statusBadge: {
    paddingHorizontal: width * 0.025,
    paddingVertical: height * 0.004,
    borderRadius: width * 0.015,
  },
  statusText: {
    fontSize: width * 0.025,
    color: '#fff',
    fontWeight: '600',
  },
  noTransactions: {
    alignItems: 'center',
    padding: width * 0.05,
  },
  noTransactionsText: {
    fontSize: width * 0.04,
    color: '#666',
    marginBottom: height * 0.005,
  },
  noTransactionsSubtext: {
    fontSize: width * 0.033,
    color: '#999',
    textAlign: 'center',
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: width * 0.05,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: width * 0.04,
    padding: width * 0.05,
    width: '100%',
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: height * 0.02,
  },
  modalTitle: {
    fontSize: width * 0.05,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    flex: 1,
  },
  closeButton: {
    padding: width * 0.01,
  },
  transactionDetails: {
    marginTop: height * 0.01,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: height * 0.012,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  detailLabel: {
    fontSize: width * 0.035,
    color: '#666',
    fontWeight: '600',
  },
  detailValue: {
    fontSize: width * 0.035,
    color: '#333',
    fontWeight: '500',
  },
  balanceInfoModal: {
    backgroundColor: '#f8f9fa',
    padding: width * 0.04,
    borderRadius: width * 0.03,
    marginBottom: height * 0.02,
  },
  balanceLabelModal: {
    fontSize: width * 0.035,
    color: '#666',
    marginBottom: height * 0.005,
  },
  balanceAmountModal: {
    fontSize: width * 0.05,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  inputContainer: {
    marginBottom: height * 0.03,
  },
  inputLabel: {
    fontSize: width * 0.035,
    color: '#333',
    marginBottom: height * 0.01,
    fontWeight: '600',
  },
  amountInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: width * 0.03,
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.015,
    fontSize: width * 0.04,
    backgroundColor: '#f8f8f8',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: width * 0.03,
  },
  modalButton: {
    flex: 1,
    paddingVertical: height * 0.015,
    borderRadius: width * 0.03,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f8f8f8',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  withdrawConfirmButton: {
    backgroundColor: '#007AFF',
  },
  cancelButtonText: {
    fontSize: width * 0.04,
    fontWeight: '600',
    color: '#666',
  },
  withdrawButtonText: {
    fontSize: width * 0.04,
    fontWeight: 'bold',
    color: '#fff',
  },
});

export default EarningsScreen;