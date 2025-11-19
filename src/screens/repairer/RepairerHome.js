// src/screens/repairer/RepairerHome.js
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
  ActivityIndicator
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getUserDataByType, debugUserStorage } from '../../utils/userStorage';

const { width, height } = Dimensions.get('window');

const RepairerHome = ({ navigation }) => {
  const [repairerData, setRepairerData] = useState(null);
  const [completedJobs, setCompletedJobs] = useState([]);
  const [jobRequests, setJobRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [showAllCompletedJobs, setShowAllCompletedJobs] = useState(false);

  // Load data from AsyncStorage on component mount
  useEffect(() => {
    loadRepairerData();
  }, []);

  const loadRepairerData = async () => {
    try {
      setLoading(true);
      
      // DEBUG: Check what's in storage
      await debugUserStorage();
      
      // EXPLICITLY get repairer data from the correct storage
      const repairerDataFromStorage = await getUserDataByType('repairer');
      console.log('🔧 Loaded repairer data in RepairerHome:', repairerDataFromStorage);
      
      if (repairerDataFromStorage) {
        // Transform the user data to match our expected structure
        const transformedData = {
          name: repairerDataFromStorage.name || 'Repairer',
          balance: repairerDataFromStorage.balance || '₱0.00',
          completedJobs: repairerDataFromStorage.completedJobs || 0,
          rating: repairerDataFromStorage.rating || '0.0',
          memberSince: repairerDataFromStorage.memberSince || new Date().getFullYear().toString(),
          email: repairerDataFromStorage.email || '',
          phone: repairerDataFromStorage.phone || '',
          address: repairerDataFromStorage.address || '',
          expertise: repairerDataFromStorage.expertise || []
        };
        setRepairerData(transformedData);
        
        // Also ensure we have a repairerProfile for backward compatibility
        await AsyncStorage.setItem('repairerProfile', JSON.stringify(transformedData));
      } else {
        console.log('❌ No repairer data found in RepairerHome');
        // Set default data if none exists - FIXED: Added default balance
        const defaultRepairerData = {
          name: 'Repairer',
          balance: '₱0.00', // Default balance for new repairers
          completedJobs: 0,
          rating: '0.0',
          memberSince: new Date().getFullYear().toString(),
          email: '',
          phone: '',
          address: '',
          expertise: []
        };
        setRepairerData(defaultRepairerData);
        await AsyncStorage.setItem('repairerProfile', JSON.stringify(defaultRepairerData));
      }

      // Load completed jobs from AsyncStorage
      const completedJobsData = await AsyncStorage.getItem('completedJobs');
      if (completedJobsData) {
        const jobs = JSON.parse(completedJobsData);
        setCompletedJobs(jobs);
      } else {
        // Set default completed jobs if none exists
        const defaultCompletedJobs = [
          {
            id: '1',
            customer: 'Maria Clara',
            service: 'Washing Machine Repair',
            location: 'Dangcagan, Bukidnon',
            date: '2024-01-15',
            price: '₱500',
            rating: 5,
            feedback: 'Excellent service! Fixed my washing machine quickly.'
          },
          {
            id: '2',
            customer: 'Juan Dela Cruz',
            service: 'Refrigerator Repair',
            location: 'Don Carlos, Bukidnon',
            date: '2024-01-14',
            price: '₱750',
            rating: 4,
            feedback: 'Good work, refrigerator is cooling perfectly now.'
          },
          {
            id: '3',
            customer: 'Ana Santos',
            service: 'Air Conditioner Repair',
            location: 'Valencia City',
            date: '2024-01-13',
            price: '₱1,200',
            rating: 5,
            feedback: 'Professional and efficient service. Highly recommended!'
          }
        ];
        setCompletedJobs(defaultCompletedJobs);
        await AsyncStorage.setItem('completedJobs', JSON.stringify(defaultCompletedJobs));
      }

      // Load job requests from customer bookings
      await loadJobRequests();

    } catch (error) {
      console.error('Error loading repairer data:', error);
      Alert.alert('Error', 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const loadJobRequests = async () => {
    try {
      // Load job requests from repairerBookings in AsyncStorage
      const repairerBookings = await AsyncStorage.getItem('repairerBookings');
      if (repairerBookings) {
        const allBookings = JSON.parse(repairerBookings);
        // Filter pending job requests for this repairer
        // Get current repairer's email or ID to filter their jobs
        const userDataString = await AsyncStorage.getItem('userData');
        const userData = userDataString ? JSON.parse(userDataString) : null;
        const repairerEmail = userData?.email;
        
        const pendingJobs = allBookings.filter(job => 
          job.status === 'pending' && 
          (job.repairerEmail === repairerEmail || job.repairerId === '1') // Fallback to ID if email not found
        );
        setJobRequests(pendingJobs);
      }
    } catch (error) {
      console.error('Error loading job requests:', error);
    }
  };

  // Function to handle job request click
  const handleJobRequestPress = (job) => {
    navigation.navigate('JobRequestDetails', { 
      job,
      onJobUpdate: loadJobRequests // Refresh job requests after update
    });
  };

  // Function to handle withdraw
  const handleWithdraw = async () => {
    if (!withdrawAmount || isNaN(withdrawAmount) || parseFloat(withdrawAmount) <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    // Extract current balance - handle both stored balance and default fallback
    let currentBalance;
    if (repairerData?.balance && repairerData.balance !== '₱0.00') {
      currentBalance = parseFloat(repairerData.balance.replace('₱', '').replace(',', ''));
    } else {
      // Use default balance if no stored balance
      currentBalance = 0.00;
    }

    const amount = parseFloat(withdrawAmount);

    if (amount > currentBalance) {
      Alert.alert('Error', 'Insufficient balance');
      return;
    }

    try {
      // Update balance
      const newBalance = currentBalance - amount;
      const updatedRepairerData = {
        ...repairerData,
        balance: `₱${newBalance.toFixed(2)}`
      };

      setRepairerData(updatedRepairerData);
      
      // Update both storage locations
      await AsyncStorage.setItem('repairerProfile', JSON.stringify(updatedRepairerData));
      
      // Also update userData if it exists
      const userDataString = await AsyncStorage.getItem('userData');
      if (userDataString) {
        const userData = JSON.parse(userDataString);
        const updatedUserData = {
          ...userData,
          balance: `₱${newBalance.toFixed(2)}`
        };
        await AsyncStorage.setItem('userData', JSON.stringify(updatedUserData));
      }

      // Save withdrawal transaction
      const withdrawals = await AsyncStorage.getItem('withdrawals');
      const withdrawalList = withdrawals ? JSON.parse(withdrawals) : [];
      withdrawalList.push({
        id: Date.now().toString(),
        amount: amount,
        date: new Date().toISOString(),
        status: 'completed'
      });
      await AsyncStorage.setItem('withdrawals', JSON.stringify(withdrawalList));

      Alert.alert('Success', `₱${amount.toFixed(2)} has been withdrawn successfully`);
      setShowWithdrawModal(false);
      setWithdrawAmount('');
    } catch (error) {
      console.error('Error processing withdrawal:', error);
      Alert.alert('Error', 'Failed to process withdrawal');
    }
  };

  // Get the display balance - FIXED: Proper fallback logic
  const getDisplayBalance = () => {
    if (repairerData?.balance && repairerData.balance !== '₱0.00') {
      return repairerData.balance;
    }
    // Return default balance if no stored balance
    return '₱0.00';
  };

  const quickStats = repairerData ? [
    { id: '1', title: 'Completed Jobs', value: repairerData.completedJobs.toString(), color: '#34C759', icon: '✅' },
    { id: '2', title: 'Rating', value: repairerData.rating, color: '#FFD700', icon: '⭐' },
    { id: '3', title: 'Balance', value: getDisplayBalance(), color: '#007AFF', icon: '💰' },
  ] : [];

  const renderJobRequest = ({ item }) => (
    <TouchableOpacity 
      style={styles.jobCard}
      onPress={() => handleJobRequestPress(item)}
    >
      <View style={styles.jobHeader}>
        <View style={styles.jobCustomer}>
          <Text style={styles.customerName}>{item.customerName || 'Customer'}</Text>
          <Text style={styles.serviceType}>{item.service}</Text>
        </View>
        <View style={[styles.urgencyBadge, { backgroundColor: '#FF9500' }]}>
          <Text style={styles.urgencyText}>New</Text>
        </View>
      </View>
      
      <View style={styles.jobDetails}>
        <Text style={styles.jobLocation}>📍 {item.customerAddress || item.location}</Text>
        <Text style={styles.jobTime}>🕒 {new Date(item.timestamp).toLocaleDateString()}</Text>
      </View>
      
      <View style={styles.jobFooter}>
        <Text style={styles.jobPrice}>{item.price}</Text>
        <TouchableOpacity 
          style={styles.viewButton}
          onPress={() => handleJobRequestPress(item)}
        >
          <Text style={styles.viewButtonText}>View Details</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  // FIXED: Removed extra closing </TouchableOpacity> tag
  const renderCompletedJob = ({ item }) => (
    <View style={styles.completedJobCard}>
      <View style={styles.completedJobHeader}>
        <Text style={styles.completedJobCustomer}>{item.customer}</Text>
        <Text style={styles.completedJobDate}>{item.date}</Text>
      </View>
      <Text style={styles.completedJobService}>{item.service}</Text>
      <View style={styles.completedJobFooter}>
        <Text style={styles.completedJobPrice}>{item.price}</Text>
        <View style={styles.ratingContainer}>
          <Text style={styles.ratingText}>⭐ {item.rating}/5</Text>
        </View>
      </View>
    </View>
  );

  const renderStatCard = ({ item }) => (
    <View style={[styles.statCard, { borderLeftColor: item.color }]}>
      <Text style={styles.statIcon}>{item.icon}</Text>
      <Text style={styles.statValue}>{item.value}</Text>
      <Text style={styles.statTitle}>{item.title}</Text>
    </View>
  );

  // Withdraw Modal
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
          
          <View style={styles.balanceInfo}>
            <Text style={styles.balanceLabel}>Available Balance:</Text>
            <Text style={styles.balanceAmount}>{getDisplayBalance()}</Text>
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

  // All Completed Jobs Modal
  const renderAllCompletedJobsModal = () => (
    <Modal
      visible={showAllCompletedJobs}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setShowAllCompletedJobs(false)}
    >
      <View style={styles.completedJobsModal}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Completed Jobs</Text>
          <TouchableOpacity 
            onPress={() => setShowAllCompletedJobs(false)}
            style={styles.closeButton}
          >
            <Text style={styles.closeButtonText}>Close</Text>
          </TouchableOpacity>
        </View>
        
        <FlatList
          data={completedJobs}
          keyExtractor={item => item.id}
          renderItem={renderCompletedJob}
          style={styles.completedJobsList}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </Modal>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text>Loading repairer data...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header with Welcome and Balance */}
      <View style={styles.header}>
        <View>
          <Text style={styles.welcomeText}>Welcome back,</Text>
          <Text style={styles.repairerName}>{repairerData?.name || 'Repairer'}</Text>
          {repairerData?.expertise && repairerData.expertise.length > 0 && (
            <Text style={styles.expertiseText}>
              Expertise: {repairerData.expertise.join(', \n ')}
            </Text>
          )}
        </View>
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Current Balance</Text>
          <Text style={styles.balanceAmount}>{getDisplayBalance()}</Text>
          <TouchableOpacity 
            style={styles.withdrawButton}
            onPress={() => setShowWithdrawModal(true)}
          >
            <Text style={styles.withdrawButtonText}>Withdraw</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Quick Stats */}
      <View style={styles.statsSection}>
        <Text style={styles.sectionTitle}>Quick Stats</Text>
        <FlatList
          data={quickStats}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={item => item.id}
          renderItem={renderStatCard}
          style={styles.statsList}
        />
      </View>

      {/* Job Requests */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Job Requests</Text>
          <TouchableOpacity onPress={() => navigation.navigate('JobRequests', { jobRequests, refresh: loadJobRequests })}>
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        </View>
        {jobRequests.length > 0 ? (
          <FlatList
            data={jobRequests.slice(0, 3)}
            keyExtractor={item => item.id}
            renderItem={renderJobRequest}
            scrollEnabled={false}
            style={styles.jobsList}
          />
        ) : (
          <View style={styles.noJobsContainer}>
            <Text style={styles.noJobsText}>No job requests available</Text>
            <Text style={styles.noJobsSubtext}>New job requests will appear here</Text>
          </View>
        )}
      </View>

      {/* Completed Jobs */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Completed Jobs</Text>
          <TouchableOpacity onPress={() => setShowAllCompletedJobs(true)}>
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        </View>
        <FlatList
          data={completedJobs.slice(0, 3)}
          keyExtractor={item => item.id}
          renderItem={renderCompletedJob}
          scrollEnabled={false}
          style={styles.completedJobsList}
        />
      </View>

      {/* Modals */}
      {renderWithdrawModal()}
      {renderAllCompletedJobsModal()}
    </ScrollView>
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
    backgroundColor: '#77A7D6',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: width * 0.05,
    backgroundColor: '#77A7D6',
    borderBottomLeftRadius: width * 0.06,
    borderBottomRightRadius: width * 0.06,
    shadowColor: '#77A7D6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  welcomeText: {
    fontSize: width * 0.04,
    color: '#e6f0fa',
    marginBottom: height * 0.005,
  },
  repairerName: {
    fontSize: width * 0.06,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: height * 0.005,
  },
  expertiseText: {
    fontSize: width * 0.035,
    color: '#e6f0fa',
    fontStyle: 'italic',
  },
  balanceCard: {
    backgroundColor: '#c2e2f8ff',
    padding: width * 0.04,
    borderRadius: width * 0.04,
    alignItems: 'center',
    minWidth: width * 0.35,
  },
  balanceLabel: {
    fontSize: width * 0.033,
    color: '#030e42ff',
    marginBottom: height * 0.005,
  },
  balanceAmount: {
    fontSize: width * 0.06,
    fontWeight: 'bold',
    color: '#01030fff',
    marginBottom: height * 0.01,
  },
  withdrawButton: {
    backgroundColor: '#FFBD59',
    paddingHorizontal: width * 0.03,
    paddingVertical: height * 0.008,
    borderRadius: width * 0.02,
  },
  withdrawButtonText: {
    fontSize: width * 0.03,
    fontWeight: '600',
    color: '#051766ff',
  },
  statsSection: {
    padding: width * 0.05,
  },
  section: {
    padding: width * 0.05,
    backgroundColor: '#77A7D6',
    marginVertical: height * 0.01,
    borderRadius: width * 0.04,
    marginHorizontal: width * 0.03,
    shadowColor: '#010f1dff',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: height * 0.02,
  },
  sectionTitle: {
    fontSize: width * 0.05,
    fontWeight: 'bold',
    color: '#fff',
  },
  seeAllText: {
    fontSize: width * 0.035,
    color: '#FFBD59',
    fontWeight: '600',
  },
  statsList: {
    marginTop: height * 0.01,
  },
  statCard: {
    backgroundColor: '#FFBD59',
    padding: width * 0.04,
    borderRadius: width * 0.03,
    marginRight: width * 0.03,
    minWidth: width * 0.25,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statIcon: {
    fontSize: width * 0.06,
    marginBottom: height * 0.005,
  },
  statValue: {
    fontSize: width * 0.05,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: height * 0.002,
  },
  statTitle: {
    fontSize: width * 0.03,
    color: '#666',
  },
  jobsList: {
    marginTop: height * 0.01,
  },
  jobCard: {
    backgroundColor: '#FFBD59',
    padding: width * 0.04,
    borderRadius: width * 0.03,
    marginBottom: height * 0.015,
    borderLeftWidth: 4,
    borderLeftColor: '#ecae50ff',
  },
  jobHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: height * 0.01,
  },
  jobCustomer: {
    flex: 1,
  },
  customerName: {
    fontSize: width * 0.042,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: height * 0.003,
  },
  serviceType: {
    fontSize: width * 0.035,
    color: '#666',
  },
  urgencyBadge: {
    paddingHorizontal: width * 0.03,
    paddingVertical: height * 0.005,
    borderRadius: width * 0.02,
  },
  urgencyText: {
    fontSize: width * 0.028,
    color: '#fff',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  jobDetails: {
    marginBottom: height * 0.01,
  },
  jobLocation: {
    fontSize: width * 0.035,
    color: '#666',
    marginBottom: height * 0.003,
  },
  jobTime: {
    fontSize: width * 0.033,
    color: '#999',
  },
  jobFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  jobPrice: {
    fontSize: width * 0.04,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  viewButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.008,
    borderRadius: width * 0.02,
  },
  viewButtonText: {
    fontSize: width * 0.03,
    color: '#fff',
    fontWeight: '600',
  },
  completedJobCard: {
    backgroundColor: '#FFBD59',
    padding: width * 0.04,
    borderRadius: width * 0.03,
    marginBottom: height * 0.015,
    borderLeftWidth: 4,
    borderLeftColor: '#ecae50ff',
  },
  completedJobHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: height * 0.008,
  },
  completedJobCustomer: {
    fontSize: width * 0.038,
    fontWeight: 'bold',
    color: '#333',
  },
  completedJobDate: {
    fontSize: width * 0.03,
    color: '#666',
  },
  completedJobService: {
    fontSize: width * 0.035,
    color: '#666',
    marginBottom: height * 0.008,
  },
  completedJobFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  completedJobPrice: {
    fontSize: width * 0.038,
    fontWeight: 'bold',
    color: '#1c6930ff',
  },
  ratingContainer: {
    backgroundColor: '#FFD700',
    paddingHorizontal: width * 0.025,
    paddingVertical: height * 0.004,
    borderRadius: width * 0.015,
  },
  ratingText: {
    fontSize: width * 0.028,
    color: '#333',
    fontWeight: '600',
  },
  completedJobsList: {
    marginTop: height * 0.01,
  },
  noJobsContainer: {
    alignItems: 'center',
    padding: width * 0.05,
  },
  noJobsText: {
    fontSize: width * 0.04,
    color: '#e6f0fa',
    marginBottom: height * 0.005,
  },
  noJobsSubtext: {
    fontSize: width * 0.033,
    color: '#e6f0fa',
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  modalTitle: {
    fontSize: width * 0.05,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: height * 0.02,
    textAlign: 'center',
  },
  balanceInfo: {
    backgroundColor: '#f8f9fa',
    padding: width * 0.04,
    borderRadius: width * 0.03,
    marginBottom: height * 0.02,
  },
  balanceLabel: {
    fontSize: width * 0.035,
    color: '#051766ff',
    marginBottom: height * 0.005,
  },
  balanceAmount: {
    fontSize: width * 0.05,
    fontWeight: 'bold',
    color: '#051766ff',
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
  completedJobsModal: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: width * 0.05,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  closeButton: {
    padding: width * 0.02,
  },
  closeButtonText: {
    fontSize: width * 0.04,
    color: '#007AFF',
    fontWeight: '600',
  },
});

export default RepairerHome;