// src/screens/customer/CustomerHome.js
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  Dimensions,
  SafeAreaView,
  ScrollView,
  Animated,
  LayoutAnimation,
  UIManager,
  Platform,
  Modal,
  Image,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getUserDataByType, debugUserStorage } from '../../utils/userStorage';

// Import your logo images from assets
const categoryLogos = {
  appliances: require('../../assets/appliances.png'),
  electronics: require('../../assets/electronics.png'),
  building: require('../../assets/buildings.png'),
  vehicles: require('../../assets/vehicles.png'),
};

const { width, height } = Dimensions.get('window');

/* Enable LayoutAnimation for Android */
if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

/* -------------------------
   SLIDE-UP SHIMMER SKELETON
-------------------------- */
const ShimmerSkeleton = () => {
  const slideAnim = useRef(new Animated.Value(40)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 1100,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 1100,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const shimmerBg = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#f1f3f5', '#e6e8eb'],
  });

  return (
    <Animated.View
      style={{
        transform: [{ translateY: slideAnim }],
        opacity: opacityAnim,
        marginTop: 10,
      }}
    >
      {[1, 2, 3].map((i) => (
        <Animated.View
          key={i}
          style={{
            height: 70,
            borderRadius: 10,
            marginBottom: 14,
            backgroundColor: shimmerBg,
          }}
        />
      ))}
    </Animated.View>
  );
};

/* -------------------------
      HERO BANNER
-------------------------- */
const HeroBanner = ({ banners, carouselRef, scrollX }) => {
  return (
    <View style={styles.carouselWrapper}>
      <ScrollView
        ref={carouselRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
      >
        {banners.map((b) => (
          <View key={b.id} style={styles.heroCard}>
            <View style={styles.heroInner}>
              <Text style={styles.heroTitle}>{b.title}</Text>
              <Text style={styles.heroSubtitle}>{b.subtitle}</Text>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={styles.dotsContainer}>
        {banners.map((_, i) => {
          const opacity = scrollX.interpolate({
            inputRange: [(i - 1) * width, i * width, (i + 1) * width],
            outputRange: [0.3, 1, 0.3],
            extrapolate: 'clamp',
          });
          return <Animated.View key={i} style={[styles.dot, { opacity }]} />;
        })}
      </View>
    </View>
  );
};

/* -------------------------
   SERVICE DETAILS MODAL
-------------------------- */
const ServiceDetailsModal = ({ visible, service, category, onClose, onBookNow }) => {
  if (!service) return null;

  const commonProblems = {
    'Washing Machine Repair': [
      'Not spinning or draining',
      'Leaking water',
      'Making unusual noises',
      'Not starting',
      'Door not locking'
    ],
    'Refrigerator Repair': [
      'Not cooling properly',
      'Leaking water',
      'Strange noises',
      'Ice maker not working',
      'Freezer too cold'
    ],
    'Air Conditioner Repair': [
      'Not cooling',
      'Water leakage',
      'Strange noises',
      'Not turning on',
      'Poor airflow'
    ],
    'Television Repair': [
      'No picture/black screen',
      'No sound',
      'Remote not working',
      'Flickering screen',
      'HDMI ports not working'
    ],
    'Smartphone Repair': [
      'Cracked screen',
      'Battery draining fast',
      'Not charging',
      'Water damage',
      'Software issues'
    ],
    'Laptop Repair': [
      'Slow performance',
      'Not turning on',
      'Keyboard issues',
      'Overheating',
      'Screen problems'
    ],
    'Plumbing Services': [
      'Leaky faucets',
      'Clogged drains',
      'Running toilet',
      'Low water pressure',
      'Water heater issues'
    ],
    'Electrical Wiring': [
      'Frequent tripping',
      'Flickering lights',
      'Outlet not working',
      'Circuit overload',
      'Old wiring replacement'
    ],
    'Car Repair': [
      'Engine won\'t start',
      'Strange noises',
      'Brake issues',
      'Check engine light',
      'Transmission problems'
    ]
  };

  const problems = commonProblems[service.name] || [
    'General maintenance required',
    'Performance issues',
    'Component replacement needed'
  ];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={onClose} style={styles.modalBackButton}>
            <Ionicons name="arrow-back" size={24} color="#051766ff" />
            <Text style={styles.modalBackText}>Back</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Service Details</Text>
          <View style={styles.modalHeaderPlaceholder} />
        </View>

        <ScrollView style={styles.modalContent}>
          <View style={styles.serviceHeader}>
            <Text style={styles.serviceType}>{service.name}</Text>
            <Text style={styles.serviceCategory}>{category}</Text>
          </View>

          <View style={styles.descriptionSection}>
            <Text style={styles.sectionTitleModal}>Description</Text>
            <Text style={styles.serviceDescriptionModal}>
              {service.description}
            </Text>
          </View>

          <View style={styles.problemsSection}>
            <Text style={styles.sectionTitleModal}>Common Problems</Text>
            {problems.map((problem, index) => (
              <View key={index} style={styles.problemItem}>
                <Ionicons name="warning-outline" size={16} color="#FF9500" />
                <Text style={styles.problemText}>{problem}</Text>
              </View>
            ))}
          </View>

          <View style={styles.notesSection}>
            <Text style={styles.sectionTitleModal}>What to Expect</Text>
            <View style={styles.noteItem}>
              <Ionicons name="time-outline" size={16} color="#007AFF" />
              <Text style={styles.noteText}>Service duration: 1-3 hours</Text>
            </View>
            <View style={styles.noteItem}>
              <Ionicons name="shield-checkmark-outline" size={16} color="#34C759" />
              <Text style={styles.noteText}>90-day service warranty</Text>
            </View>
            <View style={styles.noteItem}>
              <Ionicons name="person-outline" size={16} color="#8E8E93" />
              <Text style={styles.noteText}>Certified technician</Text>
            </View>
          </View>
        </ScrollView>

        <View style={styles.modalFooter}>
          <TouchableOpacity 
            style={styles.bookNowButton}
            onPress={onBookNow}
          >
            <Text style={styles.bookNowText}>Book Now</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const CategoryCard = ({ logo, name, onPress }) => {
  const scale = useRef(new Animated.Value(1)).current;

  return (
    <Animated.View style={{ transform: [{ scale }], marginBottom: 16 }}>
      <TouchableOpacity
        activeOpacity={0.85}
        style={styles.categoryItem}
        onPress={onPress}
        onPressIn={() => Animated.spring(scale, { toValue: 0.96, useNativeDriver: true }).start()}
        onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start()}
      >
        <View style={styles.logoContainer}>
          <Image 
            source={logo} 
            style={styles.categoryLogo}
            resizeMode="contain"
          />
        </View>
        <Text style={styles.categoryName}>{name}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

const ServiceCard = ({ service, onPress }) => {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 300,
      delay: 80,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.serviceCard,
        {
          opacity: anim,
          transform: [
            {
              translateY: anim.interpolate({
                inputRange: [0, 1],
                outputRange: [8, 0],
              }),
            },
          ],
        },
      ]}
    >
      <TouchableOpacity
        style={{ flexDirection: 'row', alignItems: 'center' }}
        onPress={onPress}
      >
        <View style={styles.serviceInfo}>
          <Text style={styles.serviceName}>{service.name}</Text>
          <Text style={styles.serviceDescription}>{service.description}</Text>
        </View>
        <View style={styles.serviceAction}>
          <Text style={styles.selectText}>Select</Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const CustomerHome = ({ navigation, route }) => {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedService, setSelectedService] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  /* -------------------------
      NEW HERO BANNERS
  -------------------------- */
  const banners = [
    { id: 1, title: 'Professional Technicians', subtitle: 'Quality repair services anytime' },
    { id: 2, title: 'Fast Home Service', subtitle: 'Technicians dispatched quickly' },
    { id: 3, title: 'Trusted & Secure', subtitle: 'Verified specialists and fixed pricing' },
  ];

  const scrollX = useRef(new Animated.Value(0)).current;
  const carouselRef = useRef(null);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      setLoading(true);
      
      // DEBUG: Check what's in storage
      await debugUserStorage();
      
      // EXPLICITLY get customer data
      const customerData = await getUserDataByType('customer');
      console.log('👤 Loaded customer data in CustomerHome:', customerData);
      
      if (customerData) {
        setUserData(customerData);
      } else {
        console.log('❌ No customer data found in CustomerHome');
        // Handle the case where no customer data is found
      }
    } catch (error) {
      console.error('Error loading customer data in CustomerHome:', error);
    } finally {
      setLoading(false);
    }
  };

  /* -------------------------
      AUTO-SCROLL CAROUSEL
  -------------------------- */
  useEffect(() => {
    let idx = 0;
    const interval = setInterval(() => {
      idx = (idx + 1) % banners.length;
      carouselRef.current?.scrollTo({ x: idx * width, animated: true });
    }, 4200);
    return () => clearInterval(interval);
  }, []);

  /* -------------------------
      CATEGORIES DATA WITH IMAGE LOGOS
  -------------------------- */
  const categoriesData = {
    appliances: {
      name: 'Appliances',
      logo: categoryLogos.appliances,
      services: [
        { id: '1', name: 'Washing Machine Repair', description: 'Fix issues with your washing machine' },
        { id: '2', name: 'Refrigerator Repair', description: 'Cooling system and compressor issues' },
        { id: '3', name: 'Air Conditioner Repair', description: 'AC cooling and maintenance' },
        { id: '4', name: 'Television Repair', description: 'Screen and electronics repair' },
        { id: '5', name: 'Microwave Repair', description: 'Heating and electronic issues' },
        { id: '6', name: 'Water Heater Repair', description: 'Heating element and thermostat' },
      ],
    },
    electronics: {
      name: 'Electronics',
      logo: categoryLogos.electronics,
      services: [
        { id: '1', name: 'Smartphone Repair', description: 'Screen, battery, and software issues' },
        { id: '2', name: 'Laptop Repair', description: 'Hardware and software troubleshooting' },
        { id: '3', name: 'Tablet Repair', description: 'Screen and battery replacement' },
        { id: '4', name: 'Computer Repair', description: 'Desktop computer issues' },
        { id: '5', name: 'Printer Repair', description: 'Printing and connectivity issues' },
        { id: '6', name: 'Camera Repair', description: 'Lens and electronics repair' },
      ],
    },
    building: {
      name: 'Building/Structural',
      logo: categoryLogos.building,
      services: [
        { id: '1', name: 'Plumbing Services', description: 'Pipe leaks and fixture repairs' },
        { id: '2', name: 'Electrical Wiring', description: 'Electrical installations and repairs' },
        { id: '3', name: 'Carpentry Work', description: 'Furniture and structural woodwork' },
        { id: '4', name: 'Painting Services', description: 'Interior and exterior painting' },
        { id: '5', name: 'Roof Repair', description: 'Leakage and structural roof issues' },
        { id: '6', name: 'Flooring Repair', description: 'Tile, wood, and concrete floors' },
      ],
    },
    vehicles: {
      name: 'Vehicles',
      logo: categoryLogos.vehicles,
      services: [
        { id: '1', name: 'Car Repair', description: 'Engine and mechanical issues' },
        { id: '2', name: 'Motorcycle Repair', description: 'Bike engine and parts repair' },
        { id: '3', name: 'Bicycle Repair', description: 'Brakes, gears, and tire issues' },
        { id: '4', name: 'Car AC Repair', description: 'Automobile air conditioning' },
        { id: '5', name: 'Brake System Repair', description: 'Brake pads and fluid issues' },
        { id: '6', name: 'Battery Replacement', description: 'Vehicle battery installation' },
      ],
    },
  };

  /* -------------------------
      CATEGORY HANDLERS
  -------------------------- */
  const handleCategorySelect = (key) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setSelectedCategory(key);
    setSearchQuery('');
  };

  const handleServiceSelect = (service, category) => {
    setSelectedService({ ...service, categoryName: category });
    setModalVisible(true);
  };

  const handleBookNow = () => {
    setModalVisible(false);
    navigation.navigate('Book Service', {
      service: selectedService.name,
      category: selectedService.categoryName,
    });
  };

  const handleBack = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setSelectedCategory(null);
    setSearchQuery('');
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setSelectedService(null);
  };

  /* -------------------------
      SEARCH HELPERS
  -------------------------- */
  const getGlobalSearchResults = () => {
    if (!searchQuery.trim()) return null;
    const results = [];

    Object.keys(categoriesData).forEach((k) => {
      const cat = categoriesData[k];
      const matches = cat.services.filter(
        (s) =>
          s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
      if (matches.length) {
        results.push({
          category: cat.name,
          categoryKey: k,
          categoryLogo: cat.logo,
          services: matches,
        });
      }
    });

    return results;
  };

  const getFilteredServices = () => {
    if (!selectedCategory) return [];
    const services = categoriesData[selectedCategory].services;
    if (!searchQuery.trim()) return services;

    return services.filter(
      (s) =>
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  /* -------------------------
      RENDER GLOBAL SEARCH RESULTS
  -------------------------- */
  const renderGlobalSearchResults = () => {
    const results = getGlobalSearchResults();
    
    if (!results || results.length === 0) {
      return (
        <View style={styles.noResults}>
          <Text style={styles.noResultsText}>No services found</Text>
          <Text style={styles.noResultsSubtext}>
            {`No matches for "${searchQuery}"`}
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.searchResultsSection}>
        <Text style={styles.searchResultsTitle}>
          Search Results for "{searchQuery}"
        </Text>
        {results.map((result, index) => (
          <View key={index} style={styles.searchResultGroup}>
            <View style={styles.searchResultHeader}>
              <View style={styles.searchResultLogoContainer}>
                <Image 
                  source={result.categoryLogo} 
                  style={styles.searchResultLogo}
                  resizeMode="contain"
                />
              </View>
              <Text style={styles.searchResultCategory}>
                {result.category}
              </Text>
            </View>
            {result.services.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                onPress={() => handleServiceSelect(service, result.category)}
              />
            ))}
          </View>
        ))}
      </View>
    );
  };

  /* -------------------------
      MAIN CONTENT SWITCH
  -------------------------- */
  const renderMainContent = () => {
    if (searchQuery.trim() && !selectedCategory) {
      return renderGlobalSearchResults();
    }
    if (selectedCategory) {
      return renderServices();
    }
    return (
      <>
        <HeroBanner banners={banners} carouselRef={carouselRef} scrollX={scrollX} />
        {loading ? <ShimmerSkeleton /> : renderCategories()}
      </>
    );
  };

  /* -------------------------
      RENDER CATEGORIES
  -------------------------- */
  const renderCategories = () => (
    <View style={styles.categoriesSection}>
      <Text style={styles.sectionTitle}>Service Categories</Text>
      <View style={styles.categoriesGrid}>
        {Object.keys(categoriesData).map((key) => {
          const cat = categoriesData[key];
          return (
            <CategoryCard
              key={key}
              logo={cat.logo}
              name={cat.name}
              onPress={() => handleCategorySelect(key)}
            />
          );
        })}
      </View>
    </View>
  );

  /* -------------------------
      RENDER CATEGORY SERVICES
  -------------------------- */
  const renderServices = () => {
    const category = categoriesData[selectedCategory];
    const services = getFilteredServices();

    return (
      <View style={styles.servicesSection}>
        <View style={styles.servicesHeader}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.servicesTitle}>{category.name} Services</Text>
          <View style={styles.placeholder} />
        </View>

        {services.length ? (
          <View style={{ paddingBottom: 40 }}>
            {services.map((item) => (
              <ServiceCard
                key={item.id}
                service={item}
                onPress={() => handleServiceSelect(item, category.name)}
              />
            ))}
          </View>
        ) : (
          <View style={styles.noResults}>
            <Text style={styles.noResultsText}>No services found</Text>
            <Text style={styles.noResultsSubtext}>
              {searchQuery ? `No matches for "${searchQuery}"` : 'No services available'}
            </Text>
          </View>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text>Loading customer data...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Welcome Header with User Info */}
      {userData && (
        <View style={styles.welcomeHeader}>
          <Text style={styles.welcomeText}>Welcome back, {userData.name}!</Text>
          <Text style={styles.welcomeSubtext}>What would you like to fix today?</Text>
        </View>
      )}

      {/* Search */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#9AA0A6" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search for any service..."
            placeholderTextColor="#9AA0A6"
            value={searchQuery}
            onChangeText={(text) => setSearchQuery(text)}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color="#9AA0A6" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView
        style={styles.mainContent}
        showsVerticalScrollIndicator={false}
      >
        {renderMainContent()}
      </ScrollView>

      {/* Service Details Modal */}
      <ServiceDetailsModal
        visible={modalVisible}
        service={selectedService}
        category={selectedService?.categoryName}
        onClose={handleCloseModal}
        onBookNow={handleBookNow}
      />
    </SafeAreaView>
  );
};

/* -------------------------
      STYLES
-------------------------- */

const basePaddingH = width * 0.04;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#77A7D6',
  },

  // Loading styles
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#77A7D6',
  },

  // Welcome Header
  welcomeHeader: {
    paddingHorizontal: basePaddingH,
    paddingTop: 20,
    paddingBottom: 10,
  },
  welcomeText: {
    fontSize: Math.max(20, width * 0.055),
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  welcomeSubtext: {
    fontSize: Math.max(14, width * 0.04),
    color: '#e6f0fa',
  },

  searchContainer: {
    paddingHorizontal: basePaddingH,
    paddingTop: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#77A7D6',
  },
  searchBar: {
    backgroundColor: '#f6f7f8',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: Math.max(14, width * 0.038),
    color: '#222',
  },

  mainContent: {
    paddingHorizontal: basePaddingH,
  },

  /* HERO */
  carouselWrapper: {
    height: height * 0.22,
    marginTop: 12,
    marginBottom: 14,
    borderRadius: 14,
    overflow: 'hidden',
  },
  heroCard: {
    width,
    height: height * 0.22,
    backgroundColor: '#3f86d1ff',
    justifyContent: 'center',
    paddingLeft: basePaddingH,
  },
  heroInner: {
    width: '70%',
  },
  heroTitle: {
    color: '#fff',
    fontSize: Math.max(18, width * 0.055),
    fontWeight: '700',
  },
  heroSubtitle: {
    color: '#eaf3ff',
    fontSize: Math.max(12, width * 0.035),
    marginTop: 6,
  },
  dotsContainer: {
    position: 'absolute',
    bottom: 10,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 6,
    backgroundColor: '#fff',
    marginHorizontal: 6,
  },

  /* CATEGORIES */
  categoriesSection: {
    marginTop: 10,
    marginBottom: 18,
  },
  sectionTitle: {
    fontSize: Math.max(16, width * 0.05),
    fontWeight: '700',
    color: '#1c2733',
    marginBottom: 10,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  categoryItem: {
    width: width * 0.44,
    backgroundColor: '#FFBD59',
    paddingVertical: 20,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#eef1f6',
    marginBottom: 14,
  },
  logoContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFBD59',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#FFBD59',
  },
  categoryLogo: {
    width: 70,
    height: 70,
  },
  categoryName: {
    fontSize: Math.max(14, width * 0.038),
    fontWeight: '600',
    color: '#1f2b36',
    textAlign: 'center',
  },

  /* SERVICES */
  servicesSection: {
    marginTop: 6,
  },
  servicesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  backButton: {
    padding: 6,
  },
  backButtonText: {
    color: '#051766ff',
    fontSize: Math.max(14, width * 0.04),
    fontWeight: '600',
  },
  servicesTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: Math.max(16, width * 0.05),
    fontWeight: '700',
  },
  placeholder: {
    width: width * 0.15,
  },

  serviceCard: {
    backgroundColor: '#FFBD59',
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#f0f2f6',
  },
  serviceInfo: {
    flex: 1,
    marginRight: 12,
  },
  serviceName: {
    fontSize: Math.max(14, width * 0.045),
    fontWeight: '700',
    color: '#12232b',
    marginBottom: 4,
  },
  serviceDescription: {
    fontSize: Math.max(12, width * 0.035),
    color: '#66707a',
    lineHeight: Math.max(18, width * 0.045),
  },
  serviceAction: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 84,
    alignItems: 'center',
  },
  selectText: {
    color: '#fff',
    fontSize: Math.max(12, width * 0.035),
    fontWeight: '700',
  },

  /* SEARCH RESULTS */
  searchResultsSection: {
    marginTop: 10,
  },
  searchResultsTitle: {
    fontSize: Math.max(16, width * 0.05),
    fontWeight: '700',
    color: '#1c2733',
    marginBottom: 16,
  },
  searchResultGroup: {
    marginBottom: 20,
  },
  searchResultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  searchResultLogoContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#eef1f6',
  },
  searchResultLogo: {
    width: 20,
    height: 20,
  },
  searchResultCategory: {
    fontSize: Math.max(14, width * 0.04),
    fontWeight: '600',
    color: '#1c2733',
  },

  /* NO RESULTS */
  noResults: {
    marginTop: 30,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  noResultsText: {
    fontSize: Math.max(16, width * 0.05),
    color: '#6c7076',
    marginBottom: 6,
    textAlign: 'center',
  },
  noResultsSubtext: {
    fontSize: Math.max(13, width * 0.038),
    color: '#9ba0a6',
    textAlign: 'center',
    lineHeight: 20,
  },

  /* MODAL STYLES */
  modalContainer: {
    flex: 1,
    backgroundColor: '#fffff',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: basePaddingH,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#77A7D6',
  },
  modalBackButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalBackText: {
    color: '#051766ff',
    fontSize: Math.max(16, width * 0.04),
    fontWeight: '600',
    marginLeft: 4,
  },
  modalTitle: {
    fontSize: Math.max(16, width * 0.05),
    fontWeight: '700',
    color: '#1c2733',
  },
  modalHeaderPlaceholder: {
    width: 80,
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: basePaddingH,
  },
  modalFooter: {
    padding: basePaddingH,
    borderTopWidth: 1,
    borderTopColor: '#77A7D6',
  },

  /* SERVICE DETAILS IN MODAL */
  serviceHeader: {
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#77A7D6',
    marginBottom: 20,
  },
  serviceType: {
    fontSize: Math.max(24, width * 0.065),
    fontWeight: '700',
    color: '#1c2733',
    marginBottom: 4,
  },
  serviceCategory: {
    fontSize: Math.max(16, width * 0.045),
    color: '#031d64ff',
    fontWeight:'bold'
  },
  descriptionSection: {
    marginBottom: 24,
  },
  problemsSection: {
    marginBottom: 24,
  },
  notesSection: {
    marginBottom: 24,
  },
  sectionTitleModal: {
    fontSize: Math.max(18, width * 0.05),
    fontWeight: '700',
    color: '#000305ff',
    marginBottom: 12,
  },
  serviceDescriptionModal: {
    fontSize: Math.max(14, width * 0.04),
    color: '#030508ff',
    lineHeight: 22,
  },
  problemItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
    paddingVertical: 6,
  },
  problemText: {
    fontSize: Math.max(14, width * 0.04),
    color: '#030508ff',
    marginLeft: 8,
    flex: 1,
    lineHeight: 20,
  },
  noteItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    paddingVertical: 6,
  },
  noteText: {
    fontSize: Math.max(14, width * 0.04),
    color: '#030508ff',
    marginLeft: 8,
    lineHeight: 20,
  },
  bookNowButton: {
    backgroundColor: '#3477ceff',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  bookNowText: {
    color: '#051766ff',
    fontSize: Math.max(16, width * 0.045),
    fontWeight: '700',
  },
});

export default CustomerHome;