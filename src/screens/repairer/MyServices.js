// src/screens/repairer/MyServices.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Dimensions,
  ScrollView,
  Alert,
  Switch,
  Modal
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

const MyServices = ({ navigation }) => {
  const [services, setServices] = useState([]);
  const [originalServices, setOriginalServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingService, setEditingService] = useState(null);
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [bulkPrices, setBulkPrices] = useState({ min: '', max: '' });
  const [hasChanges, setHasChanges] = useState(false);

  // Default services data
  const defaultServices = [
    {
      id: '1',
      category: 'Appliances',
      icon: '🛠️',
      color: '#FF6B6B',
      services: [
        { id: '1-1', name: 'Washing Machine Repair', minPrice: '', maxPrice: '', enabled: true },
        { id: '1-2', name: 'Refrigerator Repair', minPrice: '', maxPrice: '', enabled: true },
        { id: '1-3', name: 'Air Conditioner Repair', minPrice: '', maxPrice: '', enabled: true },
        { id: '1-4', name: 'Television Repair', minPrice: '', maxPrice: '', enabled: true },
        { id: '1-5', name: 'Microwave Repair', minPrice: '', maxPrice: '', enabled: true },
        { id: '1-6', name: 'Water Heater Repair', minPrice: '', maxPrice: '', enabled: true },
      ]
    },
    {
      id: '2',
      category: 'Electronics',
      icon: '📱',
      color: '#4ECDC4',
      services: [
        { id: '2-1', name: 'Smartphone Repair', minPrice: '', maxPrice: '', enabled: true },
        { id: '2-2', name: 'Laptop Repair', minPrice: '', maxPrice: '', enabled: true },
        { id: '2-3', name: 'Tablet Repair', minPrice: '', maxPrice: '', enabled: true },
        { id: '2-4', name: 'Computer Repair', minPrice: '', maxPrice: '', enabled: true },
        { id: '2-5', name: 'Printer Repair', minPrice: '', maxPrice: '', enabled: true },
        { id: '2-6', name: 'Camera Repair', minPrice: '', maxPrice: '', enabled: true },
      ]
    },
    {
      id: '3',
      category: 'Building/Structural',
      icon: '🏗️',
      color: '#45B7D1',
      services: [
        { id: '3-1', name: 'Plumbing Services', minPrice: '', maxPrice: '', enabled: true },
        { id: '3-2', name: 'Electrical Wiring', minPrice: '', maxPrice: '', enabled: true },
        { id: '3-3', name: 'Carpentry Work', minPrice: '', maxPrice: '', enabled: true },
        { id: '3-4', name: 'Painting Services', minPrice: '', maxPrice: '', enabled: true },
        { id: '3-5', name: 'Roof Repair', minPrice: '', maxPrice: '', enabled: true },
        { id: '3-6', name: 'Flooring Repair', minPrice: '', maxPrice: '', enabled: true },
      ]
    },
    {
      id: '4',
      category: 'Vehicles',
      icon: '🚗',
      color: '#96CEB4',
      services: [
        { id: '4-1', name: 'Car Repair', minPrice: '', maxPrice: '', enabled: true },
        { id: '4-2', name: 'Motorcycle Repair', minPrice: '', maxPrice: '', enabled: true },
        { id: '4-3', name: 'Bicycle Repair', minPrice: '', maxPrice: '', enabled: true },
        { id: '4-4', name: 'Car AC Repair', minPrice: '', maxPrice: '', enabled: true },
        { id: '4-5', name: 'Brake System Repair', minPrice: '', maxPrice: '', enabled: true },
        { id: '4-6', name: 'Battery Replacement', minPrice: '', maxPrice: '', enabled: true },
      ]
    }
  ];

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    try {
      setLoading(true);
      const savedServices = await AsyncStorage.getItem('repairerServices');
      
      if (savedServices) {
        const parsedServices = JSON.parse(savedServices);
        setServices(parsedServices);
        setOriginalServices(JSON.parse(JSON.stringify(parsedServices))); // Deep copy for comparison
      } else {
        setServices(defaultServices);
        setOriginalServices(JSON.parse(JSON.stringify(defaultServices))); // Deep copy for comparison
        await AsyncStorage.setItem('repairerServices', JSON.stringify(defaultServices));
      }
    } catch (error) {
      console.error('Error loading services:', error);
      Alert.alert('Error', 'Failed to load services');
      setServices(defaultServices);
      setOriginalServices(JSON.parse(JSON.stringify(defaultServices)));
    } finally {
      setLoading(false);
    }
  };

  const saveServicesToStorage = async (servicesToSave) => {
    try {
      await AsyncStorage.setItem('repairerServices', JSON.stringify(servicesToSave));
      return true;
    } catch (error) {
      console.error('Error saving services:', error);
      return false;
    }
  };

  const handleEditPrice = (categoryId, serviceId) => {
    const category = services.find(cat => cat.id === categoryId);
    const service = category?.services.find(s => s.id === serviceId);
    
    if (service) {
      setEditingService({ categoryId, serviceId, ...service });
      setPriceRange({
        min: service.minPrice || '',
        max: service.maxPrice || ''
      });
    }
  };

  const handleSavePrice = () => {
    if (!editingService) return;

    const { categoryId, serviceId } = editingService;
    
    // Validate price range
    if (priceRange.min && priceRange.max && parseFloat(priceRange.min) > parseFloat(priceRange.max)) {
      Alert.alert('Error', 'Minimum price cannot be greater than maximum price');
      return;
    }

    const updatedServices = services.map(category => {
      if (category.id === categoryId) {
        const updatedServices = category.services.map(service => {
          if (service.id === serviceId) {
            return {
              ...service,
              minPrice: priceRange.min,
              maxPrice: priceRange.max
            };
          }
          return service;
        });
        return { ...category, services: updatedServices };
      }
      return category;
    });

    setServices(updatedServices);
    setHasChanges(true);
    setEditingService(null);
    setPriceRange({ min: '', max: '' });
  };

  const handleToggleService = (categoryId, serviceId, value) => {
    const updatedServices = services.map(category => {
      if (category.id === categoryId) {
        const updatedServices = category.services.map(service => {
          if (service.id === serviceId) {
            return { ...service, enabled: value };
          }
          return service;
        });
        return { ...category, services: updatedServices };
      }
      return category;
    });

    setServices(updatedServices);
    setHasChanges(true);
  };

  const handleSetAllPrices = (categoryId) => {
    if (!bulkPrices.min || !bulkPrices.max) {
      Alert.alert('Error', 'Please enter both minimum and maximum prices');
      return;
    }

    if (parseFloat(bulkPrices.min) > parseFloat(bulkPrices.max)) {
      Alert.alert('Error', 'Minimum price cannot be greater than maximum price');
      return;
    }

    const updatedServices = services.map(category => {
      if (category.id === categoryId) {
        const updatedServices = category.services.map(service => ({
          ...service,
          minPrice: bulkPrices.min,
          maxPrice: bulkPrices.max
        }));
        return { ...category, services: updatedServices };
      }
      return category;
    });

    setServices(updatedServices);
    setHasChanges(true);
    setShowBulkModal(false);
    setBulkPrices({ min: '', max: '' });
  };

  const openBulkModal = (category) => {
    setSelectedCategory(category);
    setBulkPrices({ min: '', max: '' });
    setShowBulkModal(true);
  };

  const handleSaveChanges = async () => {
    try {
      const success = await saveServicesToStorage(services);
      if (success) {
        setOriginalServices(JSON.parse(JSON.stringify(services))); // Update original
        setHasChanges(false);
        Alert.alert('Success', 'Your service changes have been saved!', [
          { 
            text: 'OK', 
            onPress: () => {
              if (selectedCategory) {
                setSelectedCategory(null); // Go back to main page
              }
            }
          }
        ]);
      } else {
        Alert.alert('Error', 'Failed to save changes. Please try again.');
      }
    } catch (error) {
      console.error('Error saving changes:', error);
      Alert.alert('Error', 'Failed to save changes. Please try again.');
    }
  };

  const handleCancel = () => {
    if (hasChanges) {
      Alert.alert(
        'Discard Changes?',
        'You have unsaved changes. Are you sure you want to discard them?',
        [
          { text: 'Keep Editing', style: 'cancel' },
          { 
            text: 'Discard', 
            style: 'destructive',
            onPress: () => {
              setServices(JSON.parse(JSON.stringify(originalServices))); // Restore original
              setHasChanges(false);
              if (selectedCategory) {
                setSelectedCategory(null); // Go back to main page
              }
            }
          }
        ]
      );
    } else {
      if (selectedCategory) {
        setSelectedCategory(null); // Go back to main page
      }
    }
  };

  const getPriceRangeText = (service) => {
    if (!service.minPrice && !service.maxPrice) {
      return 'Not set';
    }
    if (service.minPrice && service.maxPrice) {
      return `₱${service.minPrice} - ₱${service.maxPrice}`;
    }
    if (service.minPrice) {
      return `From ₱${service.minPrice}`;
    }
    if (service.maxPrice) {
      return `Up to ₱${service.maxPrice}`;
    }
    return 'Not set';
  };

  const getCategoryStats = (category) => {
    const activeServices = category.services.filter(s => s.enabled).length;
    const pricedServices = category.services.filter(s => s.minPrice && s.maxPrice).length;
    return { activeServices, pricedServices };
  };

  const renderServiceItem = ({ item }) => (
    <View style={styles.serviceItem}>
      <View style={styles.serviceInfo}>
        <Text style={styles.serviceName}>{item.name}</Text>
        <Text style={[
          styles.priceText,
          !item.minPrice && !item.maxPrice && styles.priceNotSet
        ]}>
          {getPriceRangeText(item)}
        </Text>
      </View>
      
      <View style={styles.serviceActions}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => handleEditPrice(selectedCategory.id, item.id)}
        >
          <Ionicons name="pencil" size={16} color="#007AFF" />
        </TouchableOpacity>
        
        <Switch
          value={item.enabled}
          onValueChange={(value) => handleToggleService(selectedCategory.id, item.id, value)}
          trackColor={{ false: '#767577', true: '#81b0ff' }}
          thumbColor={item.enabled ? '#007AFF' : '#f4f3f4'}
          style={{ transform: [{ scale: 0.8 }] }}
        />
      </View>
    </View>
  );

  const renderCategoryCard = ({ item }) => {
    const stats = getCategoryStats(item);
    
    return (
      <TouchableOpacity 
        style={[styles.categoryCard, { borderLeftColor: item.color }]}
        onPress={() => setSelectedCategory(item)}
      >
        <View style={styles.categoryHeader}>
          <Text style={styles.categoryIcon}>{item.icon}</Text>
          <View style={styles.categoryInfo}>
            <Text style={styles.categoryName}>{item.category}</Text>
            <Text style={styles.categoryStats}>
              {stats.activeServices} active • {stats.pricedServices} priced
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#666" />
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading services...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft} />
        <Text style={styles.headerTitle}>My Services & Pricing</Text>
        <View style={styles.headerRight} />
      </View>

      {!selectedCategory ? (
        // Category Selection View
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.instructionsCard}>
            <Ionicons name="information-circle" size={24} color="#007AFF" />
            <View style={styles.instructionsText}>
              <Text style={styles.instructionsTitle}>Manage Your Services</Text>
              <Text style={styles.instructionsSubtitle}>
                Tap on a category to set prices and manage services. Set price ranges for each service you offer.
              </Text>
            </View>
          </View>

          {/* Category Cards Grid */}
          <FlatList
            data={services}
            keyExtractor={(item) => item.id}
            renderItem={renderCategoryCard}
            numColumns={2}
            columnWrapperStyle={styles.categoriesGrid}
            scrollEnabled={false}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.categoriesContainer}
          />

          {/* Overall Stats */}
          <View style={styles.statsCard}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {services.reduce((total, category) => 
                  total + category.services.filter(s => s.enabled).length, 0
                )}
              </Text>
              <Text style={styles.statLabel}>Active Services</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {services.reduce((total, category) => 
                  total + category.services.filter(s => s.minPrice && s.maxPrice).length, 0
                )}
              </Text>
              <Text style={styles.statLabel}>Priced Services</Text>
            </View>
          </View>
        </ScrollView>
      ) : (
        // Services List View for Selected Category
        <View style={styles.servicesContainer}>
          <View style={styles.servicesHeader}>
            <TouchableOpacity 
              style={styles.backToCategories}
              onPress={handleCancel}
            >
              <Ionicons name="arrow-back" size={20} color="#051766ff" />
              <Text style={styles.backToCategoriesText}>Back</Text>
            </TouchableOpacity>
            
            <View style={styles.categoryTitle}>
              <Text style={styles.categoryTitleIcon}>{selectedCategory.icon}</Text>
              <Text style={styles.categoryTitleText}>{selectedCategory.category}</Text>
            </View>

            <TouchableOpacity
              style={styles.bulkEditButton}
              onPress={() => openBulkModal(selectedCategory)}
            >
              <Text style={styles.bulkEditText}>Set All Prices</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={selectedCategory.services}
            keyExtractor={(item) => item.id}
            renderItem={renderServiceItem}
            style={styles.servicesList}
            showsVerticalScrollIndicator={false}
          />

          {/* Save Changes Button */}
          {hasChanges && (
            <View style={styles.saveButtonContainer}>
              <TouchableOpacity
                style={styles.saveChangesButton}
                onPress={handleSaveChanges}
              >
                <Text style={styles.saveChangesText}>Save Changes</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}

      {/* Individual Price Edit Modal */}
      {editingService && (
        <Modal
          visible={!!editingService}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setEditingService(null)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Set Price Range</Text>
              <Text style={styles.modalServiceName}>{editingService.name}</Text>
              
              <View style={styles.priceInputs}>
                <View style={styles.priceInputContainer}>
                  <Text style={styles.priceLabel}>Minimum Price (₱)</Text>
                  <TextInput
                    style={styles.priceInput}
                    placeholder="300"
                    placeholderTextColor="#999"
                    keyboardType="numeric"
                    value={priceRange.min}
                    onChangeText={(text) => setPriceRange(prev => ({ ...prev, min: text }))}
                  />
                </View>
                
                <Text style={styles.priceSeparator}>to</Text>
                
                <View style={styles.priceInputContainer}>
                  <Text style={styles.priceLabel}>Maximum Price (₱)</Text>
                  <TextInput
                    style={styles.priceInput}
                    placeholder="800"
                    placeholderTextColor="#999"
                    keyboardType="numeric"
                    value={priceRange.max}
                    onChangeText={(text) => setPriceRange(prev => ({ ...prev, max: text }))}
                  />
                </View>
              </View>

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => {
                    setEditingService(null);
                    setPriceRange({ min: '', max: '' });
                  }}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.modalButton, styles.saveButton]}
                  onPress={handleSavePrice}
                >
                  <Text style={styles.saveButtonText}>Save Price</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}

      {/* Bulk Price Modal */}
      {showBulkModal && (
        <Modal
          visible={showBulkModal}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowBulkModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Set All Prices for {selectedCategory?.category}</Text>
              <Text style={styles.modalServiceName}>
                This will set the same price range for all services in this category
              </Text>
              
              <View style={styles.priceInputs}>
                <View style={styles.priceInputContainer}>
                  <Text style={styles.priceLabel}>Minimum Price (₱)</Text>
                  <TextInput
                    style={styles.priceInput}
                    placeholder="300"
                    placeholderTextColor="#999"
                    keyboardType="numeric"
                    value={bulkPrices.min}
                    onChangeText={(text) => setBulkPrices(prev => ({ ...prev, min: text }))}
                  />
                </View>
                
                <Text style={styles.priceSeparator}>to</Text>
                
                <View style={styles.priceInputContainer}>
                  <Text style={styles.priceLabel}>Maximum Price (₱)</Text>
                  <TextInput
                    style={styles.priceInput}
                    placeholder="800"
                    placeholderTextColor="#999"
                    keyboardType="numeric"
                    value={bulkPrices.max}
                    onChangeText={(text) => setBulkPrices(prev => ({ ...prev, max: text }))}
                  />
                </View>
              </View>

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => {
                    setShowBulkModal(false);
                    setBulkPrices({ min: '', max: '' });
                  }}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.modalButton, styles.saveButton]}
                  onPress={() => handleSetAllPrices(selectedCategory.id)}
                >
                  <Text style={styles.saveButtonText}>Set All Prices</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: width * 0.05,
    paddingVertical: height * 0.02,
    backgroundColor: '#77A7D6',
    borderBottomWidth: 1,
    borderBottomColor: '#77A7D6',
  },
  headerLeft: {
    width: width * 0.1,
  },
  headerTitle: {
    fontSize: width * 0.05,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  headerRight: {
    width: width * 0.1,
  },
  content: {
    flex: 1,
    padding: width * 0.04,
  },
  instructionsCard: {
    flexDirection: 'row',
    backgroundColor: '#e3f2fd',
    padding: width * 0.04,
    borderRadius: width * 0.03,
    marginBottom: height * 0.02,
    alignItems: 'flex-start',
  },
  instructionsText: {
    flex: 1,
    marginLeft: width * 0.03,
  },
  instructionsTitle: {
    fontSize: width * 0.04,
    fontWeight: 'bold',
    color: '#092a4eff',
    marginBottom: height * 0.005,
  },
  instructionsSubtitle: {
    fontSize: width * 0.035,
    color: '#666',
    lineHeight: width * 0.05,
  },
  categoriesContainer: {
    paddingBottom: height * 0.02,
  },
  categoriesGrid: {
    justifyContent: 'space-between',
    marginBottom: height * 0.02,
  },
  categoryCard: {
    width: width * 0.43,
    backgroundColor: '#FFBD59',
    borderRadius: width * 0.04,
    padding: width * 0.04,
    marginBottom: height * 0.02,
    borderLeftWidth: 4,
    shadowColor: '#ca8b2dff',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryIcon: {
    fontSize: width * 0.08,
    marginRight: width * 0.03,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: width * 0.04,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: height * 0.005,
  },
  categoryStats: {
    fontSize: width * 0.03,
    color: '#666',
  },
  servicesContainer: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  servicesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    padding: width * 0.04,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  backToCategories: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backToCategoriesText: {
    fontSize: width * 0.035,
    color: '#051766ff',
    marginLeft: width * 0.01,
  },
  categoryTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  categoryTitleIcon: {
    fontSize: width * 0.06,
    marginRight: width * 0.02,
  },
  categoryTitleText: {
    fontSize: width * 0.045,
    fontWeight: 'bold',
    color: '#333',
  },
  bulkEditButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: width * 0.03,
    paddingVertical: height * 0.008,
    borderRadius: width * 0.02,
  },
  bulkEditText: {
    fontSize: width * 0.03,
    color: '#fff',
    fontWeight: '600',
  },
  servicesList: {
    flex: 1,
    padding: width * 0.04,
  },
  serviceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: width * 0.04,
    borderRadius: width * 0.03,
    marginBottom: height * 0.01,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  serviceInfo: {
    flex: 1,
  },
  serviceName: {
    fontSize: width * 0.038,
    fontWeight: '600',
    color: '#333',
    marginBottom: height * 0.003,
  },
  priceText: {
    fontSize: width * 0.033,
    color: '#007AFF',
    fontWeight: '500',
  },
  priceNotSet: {
    color: '#999',
    fontStyle: 'italic',
  },
  serviceActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: width * 0.02,
  },
  editButton: {
    padding: width * 0.015,
    backgroundColor: '#f0f8ff',
    borderRadius: width * 0.02,
  },
  // Save Changes Button
  saveButtonContainer: {
    padding: width * 0.04,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  saveChangesButton: {
    backgroundColor: '#007AFF',
    paddingVertical: height * 0.018,
    borderRadius: width * 0.03,
    alignItems: 'center',
  },
  saveChangesText: {
    fontSize: width * 0.04,
    fontWeight: 'bold',
    color: '#fff',
  },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: '#e3f2fd',
    borderRadius: width * 0.04,
    padding: width * 0.05,
    marginBottom: height * 0.02,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: width * 0.08,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: height * 0.005,
  },
  statLabel: {
    fontSize: width * 0.033,
    color: '#666',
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
    marginBottom: height * 0.005,
    textAlign: 'center',
  },
  modalServiceName: {
    fontSize: width * 0.04,
    color: '#666',
    textAlign: 'center',
    marginBottom: height * 0.03,
    lineHeight: width * 0.06,
  },
  priceInputs: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: height * 0.03,
  },
  priceInputContainer: {
    flex: 1,
  },
  priceLabel: {
    fontSize: width * 0.035,
    color: '#333',
    marginBottom: height * 0.008,
    fontWeight: '600',
  },
  priceInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: width * 0.03,
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.012,
    fontSize: width * 0.04,
    backgroundColor: '#f8f8f8',
    textAlign: 'center',
  },
  priceSeparator: {
    fontSize: width * 0.04,
    color: '#666',
    marginHorizontal: width * 0.03,
    marginBottom: height * 0.015,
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
  saveButton: {
    backgroundColor: '#007AFF',
  },
  cancelButtonText: {
    fontSize: width * 0.04,
    fontWeight: '600',
    color: '#666',
  },
  saveButtonText: {
    fontSize: width * 0.04,
    fontWeight: 'bold',
    color: '#fff',
  },
});

export default MyServices;