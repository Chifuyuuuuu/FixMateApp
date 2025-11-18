// src/screens/repairer/JobRequests.js
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  FlatList,
  Alert,
  Dimensions,
  RefreshControl
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

const JobRequests = ({ navigation }) => {
  const [jobRequests, setJobRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Load job requests from AsyncStorage
  useEffect(() => {
    loadJobRequests();
  }, []);

  const loadJobRequests = async () => {
    try {
      setLoading(true);
      
      // Get current repairer's email to filter their job requests
      const userDataString = await AsyncStorage.getItem('userData');
      const userData = userDataString ? JSON.parse(userDataString) : null;
      const repairerEmail = userData?.email;

      // Load job requests from repairerBookings
      const repairerBookings = await AsyncStorage.getItem('repairerBookings');
      
      if (repairerBookings) {
        const allBookings = JSON.parse(repairerBookings);
        
        // Filter bookings for this repairer with pending status
        const pendingJobs = allBookings.filter(job => 
          job.status === 'pending' && 
          (job.repairerEmail === repairerEmail || job.repairerId === '1') // Fallback to ID if email not found
        );

        // Transform the data to match our expected format
        const transformedJobs = pendingJobs.map(job => ({
          id: job.id,
          customer: job.customerName || 'Customer',
          service: job.service,
          location: job.customerAddress || job.location || 'Location not specified',
          time: formatTimeAgo(job.timestamp),
          price: job.price || 'Contact for pricing',
          urgency: 'medium', // Default urgency since we don't have this in booking data
          description: `Service requested: ${job.service}`,
          customerPhone: job.customerContact || '+63 900 000 0000',
          status: job.status,
          timestamp: job.timestamp,
          category: job.category,
          serviceIcon: job.serviceIcon
        }));

        setJobRequests(transformedJobs);
      } else {
        // No job requests found in AsyncStorage
        setJobRequests([]);
      }
    } catch (error) {
      console.error('Error loading job requests:', error);
      Alert.alert('Error', 'Failed to load job requests');
      setJobRequests([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Helper function to format timestamp to "time ago" format
  const formatTimeAgo = (timestamp) => {
    if (!timestamp) return 'Recently';
    
    const now = new Date();
    const jobTime = new Date(timestamp);
    const diffInMs = now - jobTime;
    const diffInHours = diffInMs / (1000 * 60 * 60);
    
    if (diffInHours < 1) {
      const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
      return `${diffInMinutes} minutes ago`;
    } else if (diffInHours < 24) {
      const hours = Math.floor(diffInHours);
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else {
      const days = Math.floor(diffInHours / 24);
      return `${days} day${days > 1 ? 's' : ''} ago`;
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadJobRequests();
  };

  const handleAcceptJob = async (jobId) => {
    try {
      // Update the job status to accepted in repairerBookings
      const repairerBookings = await AsyncStorage.getItem('repairerBookings');
      if (repairerBookings) {
        const allBookings = JSON.parse(repairerBookings);
        const updatedBookings = allBookings.map(job =>
          job.id === jobId ? { ...job, status: 'accepted' } : job
        );
        
        await AsyncStorage.setItem('repairerBookings', JSON.stringify(updatedBookings));
        
        // Also update customer bookings
        await updateCustomerBookingStatus(jobId, 'accepted');
        
        // Reload the job requests to reflect the change
        loadJobRequests();
        
        Alert.alert('Success', 'Job accepted successfully!');
      }
    } catch (error) {
      console.error('Error accepting job:', error);
      Alert.alert('Error', 'Failed to accept job');
    }
  };

  const updateCustomerBookingStatus = async (jobId, status) => {
    try {
      const customerBookings = await AsyncStorage.getItem('customerBookings');
      if (customerBookings) {
        const bookings = JSON.parse(customerBookings);
        const updatedBookings = bookings.map(booking =>
          booking.id === jobId ? { ...booking, status } : booking
        );
        await AsyncStorage.setItem('customerBookings', JSON.stringify(updatedBookings));
      }
    } catch (error) {
      console.error('Error updating customer booking:', error);
    }
  };

  const handleViewDetails = (job) => {
    navigation.navigate('JobRequestDetails', { 
      job,
      onJobUpdate: (updatedJob) => {
        // Reload the job requests to reflect any changes
        loadJobRequests();
      }
    });
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'high': return '#FF3B30';
      case 'medium': return '#FF9500';
      case 'low': return '#34C759';
      default: return '#666';
    }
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

  const renderJobRequest = ({ item }) => (
    <View style={styles.requestCard}>
      <View style={styles.cardHeader}>
        <View style={styles.customerInfo}>
          <Text style={styles.clientName}>{item.customer}</Text>
          <Text style={styles.serviceType}>{item.service}</Text>
        </View>
        <View style={styles.statusBadges}>
          <View style={[styles.urgencyBadge, { backgroundColor: getUrgencyColor(item.urgency) }]}>
            <Text style={styles.urgencyText}>{item.urgency}</Text>
          </View>
          {item.status !== 'pending' && (
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
              <Text style={styles.statusText}>{item.status}</Text>
            </View>
          )}
        </View>
      </View>

      <Text style={styles.location}>📍 {item.location}</Text>
      <Text style={styles.time}>🕒 {item.time}</Text>
      
      <View style={styles.priceSection}>
        <Text style={styles.price}>{item.price}</Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={styles.detailsButton}
          onPress={() => handleViewDetails(item)}
        >
          <Text style={styles.detailsText}>View Details</Text>
        </TouchableOpacity>
        
        {item.status === 'pending' && (
          <TouchableOpacity 
            style={styles.acceptButton}
            onPress={() => handleAcceptJob(item.id)}
          >
            <Text style={styles.acceptText}>Accept</Text>
          </TouchableOpacity>
        )}
        
        {item.status === 'accepted' && (
          <TouchableOpacity style={styles.acceptedButton} disabled>
            <Text style={styles.acceptedText}>Accepted</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading job requests...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.sectionTitle}>Job Requests</Text>
        <Text style={styles.subtitle}>{jobRequests.length} Available Jobs</Text>
      </View>

      {jobRequests.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>No job requests available</Text>
          <Text style={styles.emptyStateSubtext}>
            New job requests will appear here when customers book your services.
          </Text>
          <TouchableOpacity 
            style={styles.refreshButton}
            onPress={loadJobRequests}
          >
            <Text style={styles.refreshText}>Refresh</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={jobRequests}
          keyExtractor={item => item.id}
          renderItem={renderJobRequest}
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
  sectionTitle: {
    fontSize: width * 0.06,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: height * 0.005,
  },
  subtitle: {
    fontSize: width * 0.04,
    color: '#666',
  },
  listContent: {
    padding: width * 0.04,
  },
  requestCard: {
    backgroundColor: '#FFBD59',
    padding: width * 0.04,
    borderRadius: width * 0.03,
    marginBottom: height * 0.015,
    shadowColor: '#FFBD59',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: height * 0.01,
  },
  customerInfo: {
    flex: 1,
  },
  clientName: {
    fontSize: width * 0.045,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: height * 0.005,
  },
  serviceType: {
    fontSize: width * 0.038,
    color: '#666',
    marginBottom: height * 0.005,
  },
  statusBadges: {
    alignItems: 'flex-end',
  },
  urgencyBadge: {
    paddingHorizontal: width * 0.03,
    paddingVertical: height * 0.005,
    borderRadius: width * 0.02,
    marginBottom: height * 0.005,
  },
  urgencyText: {
    fontSize: width * 0.025,
    color: '#fff',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  statusBadge: {
    paddingHorizontal: width * 0.025,
    paddingVertical: height * 0.004,
    borderRadius: width * 0.015,
  },
  statusText: {
    fontSize: width * 0.023,
    color: '#fff',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  location: {
    fontSize: width * 0.035,
    color: '#666',
    marginBottom: height * 0.003,
  },
  time: {
    fontSize: width * 0.033,
    color: '#999',
    marginBottom: height * 0.01,
  },
  priceSection: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: height * 0.01,
    marginBottom: height * 0.01,
  },
  price: {
    fontSize: width * 0.045,
    fontWeight: 'bold',
    color: '#007AFF',
    textAlign: 'right',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: width * 0.03,
  },
  detailsButton: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    padding: height * 0.012,
    borderRadius: width * 0.02,
    borderWidth: 1,
    borderColor: '#007AFF',
    alignItems: 'center',
  },
  detailsText: {
    color: '#007AFF',
    fontSize: width * 0.035,
    fontWeight: '600',
  },
  acceptButton: {
    flex: 1,
    backgroundColor: '#007AFF',
    padding: height * 0.012,
    borderRadius: width * 0.02,
    alignItems: 'center',
  },
  acceptText: {
    color: '#fff',
    fontSize: width * 0.035,
    fontWeight: '600',
  },
  acceptedButton: {
    flex: 1,
    backgroundColor: '#34C759',
    padding: height * 0.012,
    borderRadius: width * 0.02,
    alignItems: 'center',
  },
  acceptedText: {
    color: '#fff',
    fontSize: width * 0.035,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: width * 0.1,
  },
  emptyStateText: {
    fontSize: width * 0.05,
    fontWeight: 'bold',
    color: '#6e6767ff',
    marginBottom: height * 0.01,
    textAlign: 'center',
  },
  emptyStateSubtext: {
    fontSize: width * 0.038,
    color: '#726868ff',
    textAlign: 'center',
    lineHeight: height * 0.025,
    marginBottom: height * 0.03,
  },
  refreshButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: width * 0.06,
    paddingVertical: height * 0.015,
    borderRadius: width * 0.03,
  },
  refreshText: {
    color: '#fff',
    fontSize: width * 0.04,
    fontWeight: '600',
  },
});

export default JobRequests;