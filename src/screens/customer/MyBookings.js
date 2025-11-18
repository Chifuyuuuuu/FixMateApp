// src/screens/customer/MyBookings.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Dimensions,
  SafeAreaView,
  Alert
} from 'react-native';

const { width, height } = Dimensions.get('window');

const MyBookings = ({ route, navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('Pending'); // 'Pending', 'Completed', 'Cancelled'
  
  const [bookings, setBookings] = useState([
    {
      id: '1',
      service: 'Washing Machine Repair',
      repairPerson: 'Leo Villanueva',
      date: 'Sept 16',
      time: '10:25 AM',
      status: 'Pending',
      price: 'P500',
      location: 'Dangcagan, Bukidnon'
    },
    {
      id: '2',
      service: 'Car Repair',
      repairPerson: 'Ramon Santos',
      date: 'Sept 10',
      time: '2:30 PM',
      status: 'Completed',
      price: 'P450',
      location: 'Malaybalay City, Bukidnon'
    },
    {
      id: '3',
      service: 'AC Maintenance',
      repairPerson: 'Juan Dela Cruz',
      date: 'Aug 05',
      time: '9:00 AM',
      status: 'Cancelled',
      price: 'P1000',
      location: 'Valencia City, Bukidnon'
    }
  ]);

  // Handle new booking from navigation params
  useEffect(() => {
    if (route.params?.newBooking) {
      const newBooking = route.params.newBooking;
      setBookings(prevBookings => [newBooking, ...prevBookings]);
      navigation.setParams({ newBooking: null });
    }
  }, [route.params?.newBooking]);

  // --- Logic: Filter by Search Query AND Active Tab ---
  const filteredBookings = bookings.filter(booking => {
    // 1. Check Search Text
    const matchesSearch = 
      booking.service.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.repairPerson.toLowerCase().includes(searchQuery.toLowerCase());

    // 2. Check Tab Status
    let matchesTab = false;
    if (activeTab === 'Pending') {
      // "Pending" tab shows Pending, Confirmed, and In Progress
      matchesTab = ['Pending', 'Confirmed', 'In Progress'].includes(booking.status);
    } else if (activeTab === 'Completed') {
      matchesTab = booking.status === 'Completed';
    } else if (activeTab === 'Cancelled') {
      matchesTab = booking.status === 'Cancelled';
    }

    return matchesSearch && matchesTab;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return '#FF9500';
      case 'Confirmed': return '#007AFF';
      case 'In Progress': return '#5856D6';
      case 'Completed': return '#34C759';
      case 'Cancelled': return '#FF3B30';
      default: return '#666';
    }
  };

  const handleBookingPress = (booking) => {
    Alert.alert(
      'Booking Details',
      `Service: ${booking.service}\nRepair Person: ${booking.repairPerson}\nDate: ${booking.date}\nTime: ${booking.time}\nStatus: ${booking.status}\nPrice: ${booking.price}\nLocation: ${booking.location}`,
      [
        { text: 'OK', style: 'default' },
        (booking.status === 'Pending' || booking.status === 'Confirmed') && {
          text: 'Cancel Booking',
          style: 'destructive',
          onPress: () => cancelBooking(booking.id)
        }
      ].filter(Boolean)
    );
  };

  const cancelBooking = (bookingId) => {
    Alert.alert(
      'Cancel Booking',
      'Are you sure you want to cancel this booking?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: () => {
            setBookings(prevBookings =>
              prevBookings.map(booking =>
                booking.id === bookingId
                  ? { ...booking, status: 'Cancelled' }
                  : booking
              )
            );
            // Optional: Automatically switch to Cancelled tab to show the change
            // setActiveTab('Cancelled'); 
            Alert.alert('Booking Cancelled', 'Your booking has been cancelled successfully.');
          }
        }
      ]
    );
  };

  const renderBookingItem = ({ item }) => (
    <TouchableOpacity
      style={styles.bookingCard}
      onPress={() => handleBookingPress(item)}
    >
      <View style={styles.bookingHeader}>
        <Text style={styles.serviceName}>{item.service}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      
      <View style={styles.bookingDetails}>
        <Text style={styles.repairPerson}>👨‍🔧 {item.repairPerson}</Text>
        <Text style={styles.bookingInfo}>📅 {item.date} at {item.time}</Text>
        <Text style={styles.bookingInfo}>📍 {item.location}</Text>
        <Text style={styles.price}>💰 {item.price}</Text>
      </View>

      {item.status === 'Pending' && (
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => cancelBooking(item.id)}
        >
          <Text style={styles.cancelButtonText}>Cancel Booking</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );

  // --- Tab Button Component ---
  const TabButton = ({ title, isActive, onPress }) => (
    <TouchableOpacity 
      style={[styles.tabItem, isActive && styles.activeTabItem]} 
      onPress={onPress}
    >
      <Text style={[styles.tabText, isActive && styles.activeTabText]}>
        {title}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchBar}
          placeholder="Search service or name..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Tabs Section */}
      <View style={styles.tabsContainer}>
        <TabButton 
          title="Pending" 
          isActive={activeTab === 'Pending'} 
          onPress={() => setActiveTab('Pending')} 
        />
        <TabButton 
          title="Completed" 
          isActive={activeTab === 'Completed'} 
          onPress={() => setActiveTab('Completed')} 
        />
        <TabButton 
          title="Cancelled" 
          isActive={activeTab === 'Cancelled'} 
          onPress={() => setActiveTab('Cancelled')} 
        />
      </View>

      {/* Bookings List */}
      <View style={styles.bookingsContent}>
        {filteredBookings.length > 0 ? (
          <FlatList
            data={filteredBookings}
            keyExtractor={item => item.id}
            renderItem={renderBookingItem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.bookingsList}
          />
        ) : (
          <View style={styles.noBookings}>
            <Text style={styles.noBookingsText}>No {activeTab.toLowerCase()} bookings</Text>
            <Text style={styles.noBookingsSubtext}>
              {searchQuery 
                ? `No results found for "${searchQuery}"` 
                : `You have no ${activeTab.toLowerCase()} bookings at the moment.`}
            </Text>
            
            {/* Only show "Book Service" button if we are in Pending tab and empty */}
            {activeTab === 'Pending' && !searchQuery && (
              <TouchableOpacity
                style={styles.bookServiceButton}
                onPress={() => navigation.navigate('Book Service')}
              >
                <Text style={styles.bookServiceButtonText}>Book a Service</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#77A7D6',
  },
  searchContainer: {
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.02,
  },
  searchBar: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  // --- Tab Styles ---
  tabsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: width * 0.04,
    marginBottom: 10,
    backgroundColor: 'rgba(255,255,255,0.2)', // Slight container background
    padding: 5,
    borderRadius: 15,
    marginHorizontal: width * 0.04,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  activeTabItem: {
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#051766',
    opacity: 0.7,
  },
  activeTabText: {
    color: '#007AFF',
    opacity: 1,
    fontWeight: 'bold',
  },
  // ----------------
  bookingsContent: {
    flex: 1,
    paddingHorizontal: width * 0.04,
  },
  bookingsList: {
    paddingVertical: height * 0.01,
  },
  bookingCard: {
    backgroundColor: '#FFBD59',
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  serviceName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    marginRight: 8,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  bookingDetails: {
    marginBottom: 12,
  },
  repairPerson: {
    fontSize: 15,
    color: '#444',
    fontWeight: '500',
    marginBottom: 4,
  },
  bookingInfo: {
    fontSize: 14,
    color: '#555',
    marginBottom: 2,
  },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
    marginTop: 6,
  },
  cancelButton: {
    backgroundColor: '#FF3B30',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 5,
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  noBookings: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    marginTop: 50,
  },
  noBookingsText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
    textAlign: 'center',
    textTransform: 'capitalize',
  },
  noBookingsSubtext: {
    fontSize: 15,
    color: '#e6f0fa',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 22,
  },
  bookServiceButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  bookServiceButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default MyBookings;