// src/screens/customer/BookService.js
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
  Alert,
  Modal,
  ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

const BookService = ({ route, navigation }) => {
  const [selectedCategory, setSelectedCategory] = useState('Appliances');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedService, setSelectedService] = useState(null);
  const [repairPersons, setRepairPersons] = useState([]);
  const [selectedRepairPerson, setSelectedRepairPerson] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showServiceDetailsModal, setShowServiceDetailsModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [loadingRepairers, setLoadingRepairers] = useState(false);

  // Common problems data for each service (keep your existing data)
  const commonProblemsData = {
    // ... (keep your existing commonProblemsData object)
  };

  // Get service and category from navigation params if coming from Home
  useEffect(() => {
  if (route.params?.service && route.params?.category) {
    const { service, category } = route.params;
    setSelectedCategory(category);
    // Find the service in our data
    const allServices = [...appliances, ...vehicles, ...building, ...electronics];
    const foundService = allServices.find(s => s.name === service);
    if (foundService) {
      setSelectedService(foundService);
      // Load repair persons directly instead of showing service details
      loadRepairPersons(foundService);
    }
  }
  
  // Set default date to tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  setSelectedDate(tomorrow.toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  }));
}, [route.params]);

  const categories = [
    { id: '1', name: 'Appliances' },
    { id: '2', name: 'Vehicles' },
    { id: '3', name: 'Building/Structural' },
    { id: '4', name: 'Electronics' },
  ];

  // Services data (keep your existing services arrays)
  const appliances = [
  { id: '1', name: 'Washing Machine', icon: 'washing-machine' },
  { id: '2', name: 'Refrigerator', icon: 'fridge-outline' }, // or 'fridge' for solid
  { id: '3', name: 'Air Conditioner', icon: 'air-conditioner' },
  { id: '4', name: 'Television', icon: 'television-classic' },
  { id: '5', name: 'Microwave', icon: 'microwave' },
  { id: '6', name: 'Water Heater', icon: 'water-boiler' },
];

const vehicles = [
  { id: '1', name: 'Car Repair', icon: 'car-hatchback' }, // or 'car-sedan'
  { id: '2', name: 'Motorcycle', icon: 'motorbike' },
  { id: '3', name: 'Bicycle', icon: 'bicycle' },
  { id: '4', name: 'Car AC Repair', icon: 'fan' }, // 'snowflake' is also good
  { id: '5', name: 'Brake System', icon: 'car-brake-abs' },
  { id: '6', name: 'Battery', icon: 'car-battery' },
];

const building = [
  { id: '1', name: 'Plumbing', icon: 'pipe-wrench' },
  { id: '2', name: 'Electrical', icon: 'lightning-bolt' }, // or 'power-plug'
  { id: '3', name: 'Carpentry', icon: 'hammer' }, // or 'saw-blade'
  { id: '4', name: 'Painting', icon: 'format-paint' },
  { id: '5', name: 'Roofing', icon: 'home-roof' },
  { id: '6', name: 'Flooring', icon: 'texture-box' }, // Represents tiles/floor
];

const electronics = [
  { id: '1', name: 'Smartphone', icon: 'cellphone' },
  { id: '2', name: 'Laptop', icon: 'laptop' },
  { id: '3', name: 'Tablet', icon: 'tablet' },
  { id: '4', name: 'Computer', icon: 'desktop-tower-monitor' },
  { id: '5', name: 'Printer', icon: 'printer' },
  { id: '6', name: 'Camera', icon: 'camera' },
];

  const getServicesByCategory = () => {
    switch (selectedCategory) {
      case 'Appliances': return appliances;
      case 'Vehicles': return vehicles;
      case 'Building/Structural': return building;
      case 'Electronics': return electronics;
      default: return appliances;
    }
  };

  // Function to load repair persons from AsyncStorage based on selected service
  const loadRepairPersons = async (service) => {
    try {
      setLoadingRepairers(true);
      
      // Load all repairer profiles and their services
      const repairerProfiles = await AsyncStorage.getItem('repairerProfile');
      const repairerServices = await AsyncStorage.getItem('repairerServices');
      
      let availableRepairers = [];

      if (repairerProfiles && repairerServices) {
        const profiles = JSON.parse(repairerProfiles);
        const servicesData = JSON.parse(repairerServices);
        
        // Convert single profile to array for consistency
        const repairersArray = Array.isArray(profiles) ? profiles : [profiles];
        
        // Find repairers who offer this service and have it enabled
        repairersArray.forEach(repairer => {
          // Find the service in repairer's services
          let serviceFound = false;
          let servicePrice = '';
          
          // Loop through all categories to find the service
          servicesData.forEach(category => {
            const serviceInCategory = category.services.find(s => 
              s.name === service.name && s.enabled
            );
            
            if (serviceInCategory) {
              serviceFound = true;
              servicePrice = serviceInCategory.minPrice && serviceInCategory.maxPrice 
                ? `₱${serviceInCategory.minPrice} - ₱${serviceInCategory.maxPrice}`
                : 'Price not set';
            }
          });
          
          if (serviceFound) {
            availableRepairers.push({
              id: repairer.id || Math.random().toString(),
              name: repairer.name || 'Repair Technician',
              rating: repairer.rating || '4.5/5.0',
              reviews: repairer.reviews || Math.floor(Math.random() * 100) + 50,
              location: repairer.address || repairer.location || 'Bukidnon, Philippines',
              experience: repairer.experience || `${Math.floor(Math.random() * 5) + 1} years`,
              price: servicePrice,
              contactNumber: repairer.phone || '+63 900 000 0000',
              image: getRandomRepairerIcon(),
              email: repairer.email || ''
            });
          }
        });
      }
      
      // If no repairers found in AsyncStorage, use default data as fallback
      if (availableRepairers.length === 0) {
        availableRepairers = getDefaultRepairers(service.name);
      }
      
      setRepairPersons(availableRepairers);
    } catch (error) {
      console.error('Error loading repair persons:', error);
      // Fallback to default data if error
      setRepairPersons(getDefaultRepairers(service.name));
    } finally {
      setLoadingRepairers(false);
    }
  };

  // Fallback default repairers data
  const getDefaultRepairers = (serviceName) => {
    const defaultRepairers = {
      'Washing Machine Repair': [
        {
          id: '1',
          name: 'Mark Dela Cruz',
          rating: '4.9/5.0',
          reviews: 270,
          location: 'Don Carlos, Bukidnon',
          experience: '5 years',
          price: '₱300 - ₱800',
          contactNumber: '+63 912 345 6789',
          image: '👨‍🔧'
        }
      ],
      'Refrigerator Repair': [
        {
          id: '2',
          name: 'Jeric Mendoza',
          rating: '4.9/5.0',
          reviews: 250,
          location: 'Cagayan De Oro City',
          experience: '6 years',
          price: '₱400 - ₱1200',
          contactNumber: '+63 918 765 4321',
          image: '🔧'
        }
      ],
      'Air Conditioner Repair': [
        {
          id: '3',
          name: 'Leo Villanueva',
          rating: '4.5/5.0',
          reviews: 160,
          location: 'Dangcagan, Bukidnon',
          experience: '4 years',
          price: '₱500 - ₱1500',
          contactNumber: '+63 919 876 5432',
          image: '❄️'
        }
      ],
      'Plumbing Services': [
        {
          id: '4',
          name: 'Juan Dela Cruz',
          rating: '4.7/5.0',
          reviews: 120,
          location: 'Valencia City, Bukidnon',
          experience: '8 years',
          price: '₱350 - ₱900',
          contactNumber: '+63 920 123 4567',
          image: '💧'
        }
      ],
      'Electrical Wiring': [
        {
          id: '5',
          name: 'Pedro Santos',
          rating: '4.8/5.0',
          reviews: 95,
          location: 'Maramag, Bukidnon',
          experience: '7 years',
          price: '₱450 - ₱1100',
          contactNumber: '+63 921 234 5678',
          image: '⚡'
        }
      ]
    };
    
    return defaultRepairers[serviceName] || [
      {
        id: 'default',
        name: 'Available Technician',
        rating: '4.5/5.0',
        reviews: 100,
        location: 'Bukidnon Area',
        experience: '3+ years',
        price: 'Contact for pricing',
        contactNumber: '+63 900 000 0000',
        image: '🔧'
      }
    ];
  };

  const getRandomRepairerIcon = () => {
    const icons = ['👨‍🔧', '👷', '🔧', '❄️', '💧', '⚡', '🔨', '🛠️'];
    return icons[Math.floor(Math.random() * icons.length)];
  };

  const handleServiceSelect = (service) => {
    setSelectedService(service);
    setShowServiceDetailsModal(true);
  };

  const handleBackFromServiceDetails = () => {
    setShowServiceDetailsModal(false);
    setSelectedService(null);
  };

  const proceedToRepairPersons = () => {
    setShowServiceDetailsModal(false);
    // Load available repair persons for this service
    loadRepairPersons(selectedService);
  };

  const handleBookRepairer = (repairPerson) => {
    setSelectedRepairPerson(repairPerson);
    setShowBookingModal(true);
  };

  // Save booking to AsyncStorage
  const saveBookingToStorage = async (booking) => {
    try {
      // Get existing bookings
      const existingBookings = await AsyncStorage.getItem('customerBookings');
      const bookings = existingBookings ? JSON.parse(existingBookings) : [];
      
      // Add new booking
      bookings.push(booking);
      
      // Save back to AsyncStorage
      await AsyncStorage.setItem('customerBookings', JSON.stringify(bookings));
      
      // Also save to repairer bookings for notification purposes
      await saveToRepairerBookings(booking);
      
      return true;
    } catch (error) {
      console.error('Error saving booking:', error);
      return false;
    }
  };

  // Save booking to repairer's list for notifications
  const saveToRepairerBookings = async (booking) => {
    try {
      const repairerBookings = await AsyncStorage.getItem('repairerBookings');
      const allRepairerBookings = repairerBookings ? JSON.parse(repairerBookings) : [];
      
      // Add booking to repairer's list
      allRepairerBookings.push({
        ...booking,
        repairerId: selectedRepairPerson.id,
        repairerName: selectedRepairPerson.name,
        repairerEmail: selectedRepairPerson.email,
        timestamp: new Date().toISOString(),
        status: 'pending' // pending, accepted, completed, cancelled
      });
      
      await AsyncStorage.setItem('repairerBookings', JSON.stringify(allRepairerBookings));
    } catch (error) {
      console.error('Error saving to repairer bookings:', error);
    }
  };

  const confirmBooking = async () => {
    if (!selectedRepairPerson) return;

    // Create booking object
    const booking = {
      id: Date.now().toString(),
      service: selectedService.name,
      repairPerson: selectedRepairPerson.name,
      repairPersonId: selectedRepairPerson.id,
      repairPersonContact: selectedRepairPerson.contactNumber,
      repairPersonEmail: selectedRepairPerson.email,
      date: selectedDate,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'Pending',
      price: selectedRepairPerson.price,
      location: selectedRepairPerson.location,
      category: selectedCategory,
      customerName: 'You', // In real app, get from user profile
      customerContact: '+63 900 000 0000', // In real app, get from user profile
      customerAddress: 'Your Location', // In real app, get from user profile
      timestamp: new Date().toISOString(),
      serviceIcon: selectedService.icon
    };

    // Save booking to AsyncStorage
    const saved = await saveBookingToStorage(booking);
    
    if (saved) {
      // Close modal
      setShowBookingModal(false);
      
      // Navigate to My Bookings tab
      navigation.navigate('My Bookings', { newBooking: booking });
      
      Alert.alert(
        'Booking Confirmed! 🎉',
        `Your ${selectedService.name} booking with ${selectedRepairPerson.name} has been confirmed.\n\nYou will receive a confirmation call at ${selectedRepairPerson.contactNumber}`,
        [{ text: 'OK' }]
      );

      // Reset selection
      setSelectedService(null);
      setRepairPersons([]);
      setSelectedRepairPerson(null);
    } else {
      Alert.alert(
        'Error',
        'Failed to save booking. Please try again.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleBackToServices = () => {
    setSelectedService(null);
    setRepairPersons([]);
  };

  const handleBackToCategories = () => {
    setSelectedCategory('Appliances');
    setSelectedService(null);
    setRepairPersons([]);
  };

  const filteredServices = getServicesByCategory().filter(service =>
    service.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Get common problems for selected service
  const getCommonProblems = () => {
    return commonProblemsData[selectedService?.name] || [
      'General maintenance required',
      'Performance issues',
      'Component replacement needed'
    ];
  };

  // ... (Keep your existing render functions: ServiceDetailsModal, renderServiceSelection, renderRepairPersonSelection, renderBookingModal)

  // Service Details Modal (keep your existing implementation)
  const renderServiceDetailsModal = () => (
    <Modal
      visible={showServiceDetailsModal}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity 
            onPress={handleBackFromServiceDetails} 
            style={styles.modalBackButton}
          >
            <Ionicons name="arrow-back" size={24} color="#007AFF" />
            <Text style={styles.modalBackText}>Back</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Service Details</Text>
          <View style={styles.modalHeaderPlaceholder} />
        </View>

        <ScrollView style={styles.modalContent}>
          <View style={styles.serviceHeader}>
            <View style={styles.modalIconContainer}>
         <MaterialCommunityIcons 
            name={selectedService?.icon} 
            size={64} 
           color="#3477ce" 
          />
           </View>
            <Text style={styles.serviceType}>{selectedService?.name}</Text>
            <Text style={styles.serviceCategory}>{selectedCategory}</Text>
          </View>

          <View style={styles.problemsSection}>
            <Text style={styles.sectionTitleModal}>Common Problems We Fix</Text>
            {getCommonProblems().map((problem, index) => (
              <View key={index} style={styles.problemItem}>
                <Ionicons name="checkmark-circle" size={18} color="#34C759" />
                <Text style={styles.problemText}>{problem}</Text>
              </View>
            ))}
          </View>

          <View style={styles.notesSection}>
            <Text style={styles.sectionTitleModal}>What to Expect</Text>
            <View style={styles.noteItem}>
              <Ionicons name="time-outline" size={18} color="#007AFF" />
              <Text style={styles.noteText}>Service duration: 1-3 hours</Text>
            </View>
            <View style={styles.noteItem}>
              <Ionicons name="shield-checkmark-outline" size={18} color="#34C759" />
              <Text style={styles.noteText}>90-day service warranty</Text>
            </View>
            <View style={styles.noteItem}>
              <Ionicons name="person-outline" size={18} color="#8E8E93" />
              <Text style={styles.noteText}>Certified technician</Text>
            </View>
            <View style={styles.noteItem}>
              <Ionicons name="cash-outline" size={18} color="#FF9500" />
              <Text style={styles.noteText}>Free diagnosis and estimate</Text>
            </View>
          </View>
        </ScrollView>

        <View style={styles.modalFooter}>
          <TouchableOpacity 
            style={styles.proceedButton}
            onPress={proceedToRepairPersons}
          >
            <Text style={styles.proceedButtonText}>View Available Repair Persons</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );

  // Render service selection view (keep your existing implementation)
  const renderServiceSelection = () => (
    <View style={styles.serviceSelection}>
      {/* Categories - Horizontal Scroll */}
      <View style={styles.categoriesContainer}>
        <Text style={styles.sectionTitle}>Categories</Text>
        <FlatList
          data={categories}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.categoryButton,
                selectedCategory === item.name && styles.categoryButtonActive
              ]}
              onPress={() => setSelectedCategory(item.name)}
            >
              <Text style={[
                styles.categoryText,
                selectedCategory === item.name && styles.categoryTextActive
              ]}>
                {item.name}
              </Text>
            </TouchableOpacity>
          )}
          style={styles.categoriesList}
        />
      </View>

      {/* Services Grid */}
      <View style={styles.servicesSection}>
        <Text style={styles.sectionTitle}>{selectedCategory}</Text>
        <FlatList
          data={filteredServices}
          keyExtractor={item => item.id}
          numColumns={2}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.serviceItem}
              onPress={() => handleServiceSelect(item)}
            >
              <View style={styles.iconContainer}>
          <MaterialCommunityIcons 
          name={item.icon} 
          size={45} 
          color="#5f8ae6ff" 
           />
               </View>
              <Text style={styles.serviceName}>{item.name}</Text>
            </TouchableOpacity>
          )}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );

  // Render repair persons selection view (keep your existing implementation with loading state)
  const renderRepairPersonSelection = () => (
    <View style={styles.repairPersonSelection}>
      {/* Sleek Header */}
      <View style={styles.selectionHeader}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBackToServices}
        >
          <Text style={styles.backButtonText}>← Back to Services</Text>
        </TouchableOpacity>
        <View style={styles.serviceHeader}>
          <MaterialCommunityIcons 
        name={selectedService.icon} 
        size={28} 
        color="#051766" 
        style={{ marginRight: 10 }} 
      />
          <Text style={styles.selectionTitle}>{selectedService.name}</Text>
        </View>
        <Text style={styles.availableText}>Available Repair Persons</Text>
      </View>

      {/* Repair Persons List - Sleek Cards */}
      {loadingRepairers ? (
        <View style={styles.loadingContainer}>
          <Text>Loading available repair persons...</Text>
        </View>
      ) : repairPersons.length > 0 ? (
        <FlatList
          data={repairPersons}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.repairPersonCard}
              onPress={() => handleBookRepairer(item)}
            >
              <View style={styles.repairPersonMain}>
                <Text style={styles.repairPersonImage}>{item.image}</Text>
                <View style={styles.repairPersonContent}>
                  <View style={styles.repairPersonHeader}>
                    <Text style={styles.repairPersonName}>{item.name}</Text>
                    <Text style={styles.repairPersonRating}>⭐ {item.rating}</Text>
                  </View>
                  
                  <View style={styles.repairPersonDetails}>
                    <Text style={styles.detailText}>📍 {item.location}</Text>
                    <Text style={styles.detailText}>💼 {item.experience} experience</Text>
                    <Text style={styles.detailText}>📞 {item.contactNumber}</Text>
                  </View>

                  <View style={styles.repairPersonFooter}>
                    <Text style={styles.priceText}>{item.price}</Text>
                    <TouchableOpacity 
                      style={styles.bookButton}
                      onPress={() => handleBookRepairer(item)}
                    >
                      <Text style={styles.bookButtonText}>Book Now</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          )}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.repairPersonsList}
        />
      ) : (
        <View style={styles.noRepairPersons}>
          <Text style={styles.noRepairPersonsIcon}>🔧</Text>
          <Text style={styles.noRepairPersonsText}>No repair persons available</Text>
          <Text style={styles.noRepairPersonsSubtext}>
            Sorry, there are no available repair persons for {selectedService.name} in your area at the moment.
          </Text>
          <TouchableOpacity 
            style={styles.backToServicesButton}
            onPress={handleBackToServices}
          >
            <Text style={styles.backToServicesText}>Back to Services</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  // Keep your existing renderBookingModal function and styles...
  const renderBookingModal = () => (
    <Modal
      visible={showBookingModal}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowBookingModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Modal Header */}
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Confirm Booking</Text>
          </View>

          {/* Service Title */}
          <View style={styles.serviceTitleContainer}>
            <Text style={styles.serviceModalTitle}>{selectedService?.name}</Text>
          </View>

          {/* Action Buttons - Top */}
          <View style={styles.modalActionsTop}>
            <TouchableOpacity 
              style={styles.cancelButtonTop}
              onPress={() => setShowBookingModal(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.confirmButtonTop}
              onPress={confirmBooking}
            >
              <Text style={styles.confirmButtonText}>Confirm Booking</Text>
            </TouchableOpacity>
          </View>

          {/* Repair Person Details */}
          <View style={styles.repairPersonModalCard}>
            <View style={styles.repairPersonModalHeader}>
              <Text style={styles.repairPersonModalImage}>{selectedRepairPerson?.image}</Text>
              <View>
                <Text style={styles.repairPersonModalName}>{selectedRepairPerson?.name}</Text>
                <Text style={styles.repairPersonModalRating}>⭐ {selectedRepairPerson?.rating} ({selectedRepairPerson?.reviews} reviews)</Text>
              </View>
            </View>
            
            <View style={styles.repairPersonModalDetails}>
              <View style={styles.modalDetailRow}>
                <Text style={styles.modalDetailLabel}>Experience:</Text>
                <Text style={styles.modalDetailValue}>{selectedRepairPerson?.experience}</Text>
              </View>
              <View style={styles.modalDetailRow}>
                <Text style={styles.modalDetailLabel}>Contact:</Text>
                <Text style={styles.modalDetailValue}>{selectedRepairPerson?.contactNumber}</Text>
              </View>
              <View style={styles.modalDetailRow}>
                <Text style={styles.modalDetailLabel}>Location:</Text>
                <Text style={styles.modalDetailValue}>{selectedRepairPerson?.location}</Text>
              </View>
              <View style={styles.modalDetailRow}>
                <Text style={styles.modalDetailLabel}>Service Date:</Text>
                <Text style={styles.modalDetailValue}>{selectedDate}</Text>
              </View>
            </View>

            <View style={styles.priceContainer}>
              <Text style={styles.priceLabel}>Service Price:</Text>
              <Text style={styles.repairPersonModalPrice}>{selectedRepairPerson?.price}</Text>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchBar}
          placeholder={
            selectedService 
              ? `Search repair persons for ${selectedService.name}...`
              : "Search for a service..."
          }
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Main Content */}
      <View style={styles.mainContent}>
        {selectedService && !showServiceDetailsModal ? renderRepairPersonSelection() : renderServiceSelection()}
      </View>

      {/* Service Details Modal */}
      {renderServiceDetailsModal()}

      {/* Booking Confirmation Modal */}
      {renderBookingModal()}
    </SafeAreaView>
  );
};

// Keep your existing styles object exactly as you had it...
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#77A7D6',
  },
  searchContainer: {
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.02,
    borderBottomWidth: 1,
    borderBottomColor: '#77A7D6',
  },
  searchBar: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: width * 0.03,
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.015,
    fontSize: width * 0.04,
    backgroundColor: '#f8f8f8',
  },
  mainContent: {
    flex: 1,
  },
  // Service Selection Styles
  serviceSelection: {
    flex: 1,
    paddingHorizontal: width * 0.04,
  },
  categoriesContainer: {
    marginBottom: height * 0.02,
  },
  categoriesList: {
    marginTop: height * 0.01,
  },
  sectionTitle: {
    fontSize: width * 0.05,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: height * 0.01,
  },
  categoryButton: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: width * 0.05,
    paddingVertical: height * 0.012,
    borderRadius: width * 0.08,
    marginRight: width * 0.03,
  },
  categoryButtonActive: {
    backgroundColor: '#FFBD59',
  },
  categoryText: {
    fontSize: width * 0.038,
    fontWeight: '500',
    color: '#666',
  },
  categoryTextActive: {
    color: '#051766ff',
    fontWeight: '600',
  },
  servicesSection: {
    flex: 1,
  },
  serviceItem: {
    width: width * 0.44,
    backgroundColor: '#FFBD59',
    padding: width * 0.04,
    borderRadius: width * 0.04,
    alignItems: 'center',
    margin: width * 0.015,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  serviceIcon: {
    fontSize: width * 0.1,
    marginBottom: height * 0.01,
  },
  serviceName: {
    fontSize: width * 0.035,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  // Repair Person Selection Styles
  repairPersonSelection: {
    flex: 1,
    backgroundColor: '#77A7D6',
  },
  selectionHeader: {
    backgroundColor: '#77A7D6',
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.02,
    borderBottomWidth: 1,
    borderBottomColor: '#77A7D6',
  },
  backButton: {
    marginBottom: height * 0.01,
  },
  backButtonText: {
    color: '#031d64ff',
    fontSize: width * 0.04,
    fontWeight: '600',
  },
  serviceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: height * 0.005,
  },
  serviceIconHeader: {
    fontSize: width * 0.06,
    marginRight: width * 0.03,
  },
  selectionTitle: {
    fontSize: width * 0.05,
    fontWeight: 'bold',
    color: '#1c2733',
  },
  availableText: {
    fontSize: width * 0.038,
    color: '#000305ff',
    marginTop: height * 0.005,
  },
  repairPersonsList: {
    padding: width * 0.04,
  },
  repairPersonCard: {
    backgroundColor: '#ffffff',
    borderRadius: width * 0.04,
    marginBottom: height * 0.02,
    padding: width * 0.04,
    shadowColor: '#ffffff',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderLeftWidth: 4,
    borderLeftColor: '#f3ebebff',
  },
  repairPersonMain: {
    flexDirection: 'row',
  },
  repairPersonImage: {
    fontSize: width * 0.08,
    marginRight: width * 0.04,
  },
  repairPersonContent: {
    flex: 1,
  },
  repairPersonHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: height * 0.01,
  },
  repairPersonName: {
    fontSize: width * 0.045,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  repairPersonRating: {
    fontSize: width * 0.035,
    color: '#e9e50cff',
    fontWeight: '600',
  },
  repairPersonDetails: {
    marginBottom: height * 0.015,
  },
  detailText: {
    fontSize: width * 0.035,
    color: '#666',
    marginBottom: height * 0.003,
  },
  repairPersonFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceText: {
    fontSize: width * 0.04,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  bookButton: {
    backgroundColor: '#FFBD59',
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.01,
    borderRadius: width * 0.02,
  },
  bookButtonText: {
    color: '#051766ff',
    fontSize: width * 0.035,
    fontWeight: '600',
  },
  noRepairPersons: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: width * 0.1,
  },
  noRepairPersonsIcon: {
    fontSize: width * 0.15,
    marginBottom: height * 0.02,
    opacity: 0.5,
  },
  noRepairPersonsText: {
    fontSize: width * 0.05,
    color: '#666',
    marginBottom: height * 0.01,
    textAlign: 'center',
    fontWeight: '600',
  },
  noRepairPersonsSubtext: {
    fontSize: width * 0.04,
    color: '#999',
    textAlign: 'center',
    lineHeight: width * 0.06,
    marginBottom: height * 0.03,
  },
  backToServicesButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: width * 0.06,
    paddingVertical: height * 0.015,
    borderRadius: width * 0.03,
  },
  backToServicesText: {
    color: '#fff',
    fontSize: width * 0.04,
    fontWeight: '600',
  },
  // Service Details Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.02,
    borderBottomWidth: 1,
    borderBottomColor: '#f2f3f5',
  },
  modalBackButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalBackText: {
    color: '#051766ff',
    fontSize: width * 0.04,
    fontWeight: '600',
    marginLeft: 4,
  },
  modalTitle: {
    fontSize: width * 0.05,
    fontWeight: '700',
    color: '#1c2733',
  },
  modalHeaderPlaceholder: {
    width: 80,
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: width * 0.04,
  },
  modalFooter: {
    padding: width * 0.04,
    borderTopWidth: 1,
    borderTopColor: '#f2f3f5',
  },
  serviceHeader: {
    paddingVertical: height * 0.03,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#f2f3f5',
    marginBottom: height * 0.02,
  },
  serviceType: {
    fontSize: width * 0.065,
    fontWeight: '700',
    color: '#1c2733',
    marginBottom: height * 0.005,
    textAlign: 'center',
  },
  serviceCategory: {
    fontSize: width * 0.045,
    color: '#1c2733',
    fontWeight: '600',
    textAlign: 'center',
  },
  problemsSection: {
    marginBottom: height * 0.03,
  },
  notesSection: {
    marginBottom: height * 0.03,
  },
  sectionTitleModal: {
    fontSize: width * 0.05,
    fontWeight: '700',
    color: '#1c2733',
    marginBottom: height * 0.015,
  },
  problemItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: height * 0.012,
    paddingVertical: height * 0.006,
  },
  problemText: {
    fontSize: width * 0.04,
    color: '#66707a',
    marginLeft: width * 0.03,
    flex: 1,
    lineHeight: width * 0.06,
  },
  noteItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: height * 0.012,
    paddingVertical: height * 0.006,
  },
  noteText: {
    fontSize: width * 0.04,
    color: '#66707a',
    marginLeft: width * 0.03,
    lineHeight: width * 0.06,
  },
  proceedButton: {
    backgroundColor: '#3477ceff',
    paddingVertical: height * 0.02,
    borderRadius: width * 0.03,
    alignItems: 'center',
  },
  proceedButtonText: {
    color: '#051766ff',
    fontSize: width * 0.045,
    fontWeight: '700',
  },
  // Booking Modal Styles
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
    width: '100%',
    padding: width * 0.05,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  serviceTitleContainer: {
    marginBottom: height * 0.02,
  },
  serviceModalTitle: {
    fontSize: width * 0.045,
    color: '#666',
    textAlign: 'center',
  },
  modalActionsTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: height * 0.03,
    gap: width * 0.03,
  },
  cancelButtonTop: {
    flex: 1,
    backgroundColor: '#f8f8f8',
    paddingVertical: height * 0.015,
    borderRadius: width * 0.03,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  confirmButtonTop: {
    flex: 1,
    backgroundColor: '#007AFF',
    paddingVertical: height * 0.015,
    borderRadius: width * 0.03,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: width * 0.04,
    fontWeight: '600',
    color: '#666',
  },
  confirmButtonText: {
    fontSize: width * 0.04,
    fontWeight: 'bold',
    color: '#fff',
  },
  repairPersonModalCard: {
    backgroundColor: '#f8f9fa',
    padding: width * 0.04,
    borderRadius: width * 0.03,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  repairPersonModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: height * 0.02,
  },
  repairPersonModalImage: {
    fontSize: width * 0.08,
    marginRight: width * 0.04,
  },
  repairPersonModalName: {
    fontSize: width * 0.045,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: height * 0.005,
  },
  repairPersonModalRating: {
    fontSize: width * 0.035,
    color: '#666',
  },
  repairPersonModalDetails: {
    marginBottom: height * 0.02,
  },
  modalDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: height * 0.012,
    paddingBottom: height * 0.01,
    borderBottomWidth: 1,
    borderBottomColor: '#e8e8e8',
  },
  modalDetailLabel: {
    fontSize: width * 0.038,
    color: '#666',
    fontWeight: '500',
  },
  modalDetailValue: {
    fontSize: width * 0.038,
    color: '#333',
    fontWeight: '600',
    textAlign: 'right',
    flex: 1,
    marginLeft: width * 0.02,
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: height * 0.01,
    borderTopWidth: 2,
    borderTopColor: '#e8e8e8',
  },
  priceLabel: {
    fontSize: width * 0.04,
    fontWeight: '600',
    color: '#333',
  },
  repairPersonModalPrice: {
    fontSize: width * 0.045,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
});

export default BookService;