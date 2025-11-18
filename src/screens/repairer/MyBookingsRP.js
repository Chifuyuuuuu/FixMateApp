// src/screens/customer/MyBookings.js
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
  RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

const MyBookingsRP = ({ navigation }) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('pending'); // 'pending' or 'completed'

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      setLoading(true);
      
      // Load customer bookings from AsyncStorage
      const customerBookings = await AsyncStorage.getItem('customerBookings');
      
      if (customerBookings) {
        const allBookings = JSON.parse(customerBookings);
        
        // Sort bookings by timestamp (newest first)
        const sortedBookings = allBookings.sort((a, b) => 
          new Date(b.timestamp) - new Date(a.timestamp)
        );
        
        setBookings(sortedBookings);
      } else {
        // No bookings found
        setBookings([]);
      }
    } catch (error) {
      console.error('Error loading bookings:', error);
      Alert.alert('Error', 'Failed to load bookings');
      setBookings([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadBookings();
  };

  const handleCompleteBooking = async (bookingId) => {
    try {
      Alert.alert(
        'Complete Booking',
        'Are you sure you want to mark this booking as completed?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Complete',
            style: 'destructive',
            onPress: async () => {
              // Update booking status in customer bookings
              const customerBookings = await AsyncStorage.getItem('customerBookings');
              if (customerBookings) {
                const allBookings = JSON.parse(customerBookings);
                const updatedBookings = allBookings.map(booking =>
                  booking.id === bookingId ? { ...booking, status: 'completed' } : booking
                );
                await AsyncStorage.setItem('customerBookings', JSON.stringify(updatedBookings));
              }

              // Also update in repairer bookings
              const repairerBookings = await AsyncStorage.getItem('repairerBookings');
              if (repairerBookings) {
                const allRepairerBookings = JSON.parse(repairerBookings);
                const updatedRepairerBookings = allRepairerBookings.map(booking =>
                  booking.id === bookingId ? { ...booking, status: 'completed' } : booking
                );
                await AsyncStorage.setItem('repairerBookings', JSON.stringify(updatedRepairerBookings));
              }

              // Save to completed jobs for repairer
              await saveToCompletedJobs(bookingId);

              // Reload bookings
              loadBookings();

              Alert.alert('Success', 'Booking marked as completed!');
            }
          }
        ]
      );
    } catch (error) {
      console.error('Error completing booking:', error);
      Alert.alert('Error', 'Failed to complete booking');
    }
  };

  const saveToCompletedJobs = async (bookingId) => {
    try {
      // Find the booking to save
      const customerBookings = await AsyncStorage.getItem('customerBookings');
      if (customerBookings) {
        const allBookings = JSON.parse(customerBookings);
        const bookingToComplete = allBookings.find(booking => booking.id === bookingId);
        
        if (bookingToComplete) {
          // Load existing completed jobs
          const completedJobs = await AsyncStorage.getItem('completedJobs');
          const allCompletedJobs = completedJobs ? JSON.parse(completedJobs) : [];
          
          // Add new completed job with rating and feedback fields
          const completedJob = {
            ...bookingToComplete,
            rating: 0, // Default rating
            feedback: '', // Empty feedback initially
            completedDate: new Date().toISOString().split('T')[0] // Today's date
          };
          
          allCompletedJobs.push(completedJob);
          await AsyncStorage.setItem('completedJobs', JSON.stringify(allCompletedJobs));
        }
      }
    } catch (error) {
      console.error('Error saving to completed jobs:', error);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    try {
      Alert.alert(
        'Cancel Booking',
        'Are you sure you want to cancel this booking?',
        [
          { text: 'No', style: 'cancel' },
          {
            text: 'Yes, Cancel',
            style: 'destructive',
            onPress: async () => {
              // Update booking status in customer bookings
              const customerBookings = await AsyncStorage.getItem('customerBookings');
              if (customerBookings) {
                const allBookings = JSON.parse(customerBookings);
                const updatedBookings = allBookings.map(booking =>
                  booking.id === bookingId ? { ...booking, status: 'cancelled' } : booking
                );
                await AsyncStorage.setItem('customerBookings', JSON.stringify(updatedBookings));
              }

              // Also update in repairer bookings
              const repairerBookings = await AsyncStorage.getItem('repairerBookings');
              if (repairerBookings) {
                const allRepairerBookings = JSON.parse(repairerBookings);
                const updatedRepairerBookings = allRepairerBookings.map(booking =>
                  booking.id === bookingId ? { ...booking, status: 'cancelled' } : booking
                );
                await AsyncStorage.setItem('repairerBookings', JSON.stringify(updatedRepairerBookings));
              }

              // Reload bookings
              loadBookings();

              Alert.alert('Success', 'Booking cancelled successfully!');
            }
          }
        ]
      );
    } catch (error) {
      console.error('Error cancelling booking:', error);
      Alert.alert('Error', 'Failed to cancel booking');
    }
  };

  const handleContactRepairer = (repairPersonContact) => {
    Alert.alert(
      'Contact Repairer',
      `Call ${repairPersonContact}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Call', onPress: () => console.log('Calling:', repairPersonContact) }
      ]
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#FF9500';
      case 'accepted': return '#007AFF';
      case 'completed': return '#34C759';
      case 'cancelled': return '#FF3B30';
      default: return '#666';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending': return 'Waiting for acceptance';
      case 'accepted': return 'Accepted by repairer';
      case 'completed': return 'Completed';
      case 'cancelled': return 'Cancelled';
      default: return status;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Date not set';
    
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      return dateString;
    }
  };

  const filteredBookings = bookings.filter(booking => {
    if (activeTab === 'pending') {
      return booking.status === 'pending' || booking.status === 'accepted';
    } else {
      return booking.status === 'completed' || booking.status === 'cancelled';
    }
  });

  const pendingBookings = bookings.filter(booking => 
    booking.status === 'pending' || booking.status === 'accepted'
  );
  const completedBookings = bookings.filter(booking => 
    booking.status === 'completed' || booking.status === 'cancelled'
  );

  const renderBookingCard = ({ item }) => (
    <View style={styles.bookingCard}>
      <View style={styles.bookingHeader}>
        <View style={styles.serviceInfo}>
          <Text style={styles.serviceIcon}>{item.serviceIcon || '🔧'}</Text>
          <View style={styles.serviceDetails}>
            <Text style={styles.serviceName}>{item.service}</Text>
            <Text style={styles.repairerName}>with {item.repairPerson}</Text>
          </View>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
        </View>
      </View>

      <View style={styles.bookingDetails}>
        <View style={styles.detailRow}>
          <Ionicons name="calendar-outline" size={16} color="#666" />
          <Text style={styles.detailText}>{formatDate(item.date)}</Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="time-outline" size={16} color="#666" />
          <Text style={styles.detailText}>{item.time}</Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="location-outline" size={16} color="#666" />
          <Text style={styles.detailText}>{item.location}</Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="call-outline" size={16} color="#666" />
          <Text style={styles.detailText}>{item.repairPersonContact}</Text>
        </View>
      </View>

      <View style={styles.priceSection}>
        <Text style={styles.priceLabel}>Total Price:</Text>
        <Text style={styles.price}>{item.price}</Text>
      </View>

      <View style={styles.actionButtons}>
        {item.status === 'accepted' && (
          <>
            <TouchableOpacity
              style={styles.completeButton}
              onPress={() => handleCompleteBooking(item.id)}
            >
              <Text style={styles.completeButtonText}>Mark as Completed</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.contactButton}
              onPress={() => handleContactRepairer(item.repairPersonContact)}
            >
              <Ionicons name="call" size={16} color="#007AFF" />
              <Text style={styles.contactButtonText}>Call Customer</Text>
            </TouchableOpacity>
          </>
        )}
        
        {item.status === 'pending' && (
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => handleCancelBooking(item.id)}
          >
            <Text style={styles.cancelButtonText}>Cancel Booking</Text>
          </TouchableOpacity>
        )}

        {item.status === 'completed' && (
          <View style={styles.completedSection}>
            <Ionicons name="checkmark-circle" size={24} color="#34C759" />
            <Text style={styles.completedText}>Service Completed</Text>
          </View>
        )}

        {item.status === 'cancelled' && (
          <View style={styles.cancelledSection}>
            <Ionicons name="close-circle" size={24} color="#FF3B30" />
            <Text style={styles.cancelledText}>Booking Cancelled</Text>
          </View>
        )}
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading your bookings...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Bookings</Text>
        <Text style={styles.headerSubtitle}>
          {bookings.length} total bookings
        </Text>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'pending' && styles.activeTab]}
          onPress={() => setActiveTab('pending')}
        >
          <Text style={[styles.tabText, activeTab === 'pending' && styles.activeTabText]}>
            Pending ({pendingBookings.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'completed' && styles.activeTab]}
          onPress={() => setActiveTab('completed')}
        >
          <Text style={[styles.tabText, activeTab === 'completed' && styles.activeTabText]}>
            History ({completedBookings.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Bookings List */}
      {filteredBookings.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="document-text-outline" size={64} color="#ccc" />
          <Text style={styles.emptyStateTitle}>
            {activeTab === 'pending' ? 'No Pending Bookings' : 'No Booking History'}
          </Text>
          <Text style={styles.emptyStateText}>
            {activeTab === 'pending' 
              ? 'Your pending bookings will appear here once you book a service.'
              : 'Your completed and cancelled bookings will appear here.'
            }
          </Text>
          {activeTab === 'pending' && (
            <TouchableOpacity
              style={styles.bookServiceButton}
              onPress={() => navigation.navigate('Book Service')}
            >
              <Text style={styles.bookServiceText}>Book a Service</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <FlatList
          data={filteredBookings}
          keyExtractor={item => item.id}
          renderItem={renderBookingCard}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#007AFF']}
            />
          }
        />
      )}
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
    backgroundColor: '#77A7D6',
    padding: width * 0.05,
    borderBottomWidth: 1,
    borderBottomColor: '#77A7D6',
  },
  headerTitle: {
    fontSize: width * 0.06,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: height * 0.005,
  },
  headerSubtitle: {
    fontSize: width * 0.04,
    color: '#666',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#77A7D6',
    paddingHorizontal: width * 0.04,
    borderBottomWidth: 1,
    borderBottomColor: '#77A7D6',
  },
  tab: {
    flex: 1,
    paddingVertical: height * 0.015,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#051766ff',
  },
  tabText: {
    fontSize: width * 0.04,
    fontWeight: '600',
    color: '#051766ff',
  },
  activeTabText: {
    color: '#051766ff',
  },
  listContent: {
    padding: width * 0.04,
  },
  bookingCard: {
    backgroundColor: '#FFBD59',
    borderRadius: width * 0.04,
    padding: width * 0.04,
    marginBottom: height * 0.02,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: height * 0.015,
  },
  serviceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  serviceIcon: {
    fontSize: width * 0.08,
    marginRight: width * 0.03,
  },
  serviceDetails: {
    flex: 1,
  },
  serviceName: {
    fontSize: width * 0.045,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: height * 0.003,
  },
  repairerName: {
    fontSize: width * 0.035,
    color: '#666',
  },
  statusBadge: {
    paddingHorizontal: width * 0.03,
    paddingVertical: height * 0.006,
    borderRadius: width * 0.02,
  },
  statusText: {
    fontSize: width * 0.03,
    color: '#fff',
    fontWeight: '600',
    textAlign: 'center',
  },
  bookingDetails: {
    marginBottom: height * 0.015,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: height * 0.008,
  },
  detailText: {
    fontSize: width * 0.035,
    color: '#666',
    marginLeft: width * 0.02,
    flex: 1,
  },
  priceSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: height * 0.01,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    marginBottom: height * 0.015,
  },
  priceLabel: {
    fontSize: width * 0.038,
    fontWeight: '600',
    color: '#333',
  },
  price: {
    fontSize: width * 0.045,
    fontWeight: 'bold',
    color: '#051766ff',
  },
  actionButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: width * 0.02,
  },
  completeButton: {
    backgroundColor: '#34C759',
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.012,
    borderRadius: width * 0.02,
    flex: 1,
    alignItems: 'center',
  },
  completeButtonText: {
    color: '#fff',
    fontSize: width * 0.035,
    fontWeight: '600',
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f8ff',
    paddingHorizontal: width * 0.03,
    paddingVertical: height * 0.012,
    borderRadius: width * 0.02,
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  contactButtonText: {
    color: '#007AFF',
    fontSize: width * 0.035,
    fontWeight: '600',
    marginLeft: width * 0.01,
  },
  cancelButton: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.012,
    borderRadius: width * 0.02,
    flex: 1,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: width * 0.035,
    fontWeight: '600',
  },
  completedSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: height * 0.01,
    backgroundColor: '#f0fff4',
    borderRadius: width * 0.02,
    borderWidth: 1,
    borderColor: '#34C759',
    flex: 1,
  },
  completedText: {
    color: '#34C759',
    fontSize: width * 0.035,
    fontWeight: '600',
    marginLeft: width * 0.01,
  },
  cancelledSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: height * 0.01,
    backgroundColor: '#fff0f0',
    borderRadius: width * 0.02,
    borderWidth: 1,
    borderColor: '#FF3B30',
    flex: 1,
  },
  cancelledText: {
    color: '#FF3B30',
    fontSize: width * 0.035,
    fontWeight: '600',
    marginLeft: width * 0.01,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: width * 0.1,
  },
  emptyStateTitle: {
    fontSize: width * 0.05,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: height * 0.01,
    textAlign: 'center',
  },
  emptyStateText: {
    fontSize: width * 0.038,
    color: '#051766ff',
    textAlign: 'center',
    lineHeight: height * 0.025,
    marginBottom: height * 0.03,
  },
  bookServiceButton: {
    backgroundColor: '#FFBD59',
    paddingHorizontal: width * 0.06,
    paddingVertical: height * 0.015,
    borderRadius: width * 0.03,
  },
  bookServiceText: {
    color: '#051766ff',
    fontSize: width * 0.04,
    fontWeight: '600',
  },
});

export default MyBookingsRP;