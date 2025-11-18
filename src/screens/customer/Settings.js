// src/screens/customer/Settings.js
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  FlatList, 
  StyleSheet, 
  Alert,
  Dimensions,
  Switch,
  Modal,
  TextInput,
  ScrollView,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StorageService, StorageKeys } from '../../utils/userStorage';
const { width, height } = Dimensions.get('window');

const Settings = ({ navigation }) => {
  const [userData, setUserData] = useState({
    name: 'Kharyll Joyce',
    email: 'kharyll@example.com',
    phone: '+63 912 345 6789',
    userType: 'customer',
    address: '123 Main Street, Dangcagan, Bukidnon'
  });
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkModeEnabled, setDarkModeEnabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingField, setEditingField] = useState('');
  const [editValue, setEditValue] = useState('');
  const [languageModalVisible, setLanguageModalVisible] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('English');

  useEffect(() => {
    loadUserData();
    loadPreferences();
  }, []);

  const loadUserData = async () => {
    try {
      setLoading(true);
      const storedUser = await AsyncStorage.getItem('userData');
      if (storedUser) {
        const user = JSON.parse(storedUser);
        setUserData(prev => ({ ...prev, ...user }));
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPreferences = async () => {
    try {
      const preferences = await AsyncStorage.getItem('userPreferences');
      if (preferences) {
        const { notifications, darkMode, language } = JSON.parse(preferences);
        setNotificationsEnabled(notifications ?? true);
        setDarkModeEnabled(darkMode ?? false);
        setSelectedLanguage(language || 'English');
      }
    } catch (error) {
      console.error('Error loading preferences:', error);
    }
  };

  const savePreferences = async () => {
    try {
      const preferences = {
        notifications: notificationsEnabled,
        darkMode: darkModeEnabled,
        language: selectedLanguage
      };
      await AsyncStorage.setItem('userPreferences', JSON.stringify(preferences));
    } catch (error) {
      console.error('Error saving preferences:', error);
    }
  };

  const getInitials = (name) => {
    if (!name || typeof name !== 'string') {
      return 'U';
    }
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const menuItems = [
    { 
      id: '1', 
      name: 'Personal Information', 
      icon: 'person-outline',
      description: 'Manage your personal details',
      type: 'navigation'
    },
    { 
      id: '2', 
      name: 'My Addresses', 
      icon: 'location-outline',
      description: 'Update your service locations',
      type: 'navigation'
    },
    { 
      id: '3', 
      name: 'Transaction History', 
      icon: 'receipt-outline',
      description: 'View your payment history',
      type: 'navigation'
    },
    { 
      id: '4', 
      name: 'Subscription', 
      icon: 'diamond-outline',
      description: 'Manage your subscription plan',
      type: 'navigation',
      badge: 'Premium'
    },
    { 
      id: '5', 
      name: 'Notifications', 
      icon: 'notifications-outline',
      description: 'Control your notification settings',
      type: 'toggle',
      value: notificationsEnabled,
      onToggle: setNotificationsEnabled
    },
    { 
      id: '6', 
      name: 'Dark Mode', 
      icon: 'moon-outline',
      description: 'Switch between light and dark theme',
      type: 'toggle',
      value: darkModeEnabled,
      onToggle: setDarkModeEnabled
    },
    { 
      id: '7', 
      name: 'Language', 
      icon: 'language-outline',
      description: 'Change app language',
      type: 'navigation',
      value: selectedLanguage
    },
    { 
      id: '8', 
      name: 'Terms and Conditions', 
      icon: 'document-text-outline',
      description: 'Read our terms of service',
      type: 'navigation'
    },
    { 
      id: '9', 
      name: 'Privacy Policy', 
      icon: 'shield-checkmark-outline',
      description: 'Learn about data privacy',
      type: 'navigation'
    },
    { 
      id: '10', 
      name: 'Help & Support', 
      icon: 'help-circle-outline',
      description: 'Get help and contact support',
      type: 'navigation'
    },
    { 
      id: '11', 
      name: 'About', 
      icon: 'information-circle-outline',
      description: 'About FixMate app',
      type: 'navigation'
    },
  ];

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'tl', name: 'Filipino' },
    { code: 'es', name: 'Spanish' },
    { code: 'zh', name: 'Chinese' },
  ];

  const handleLogout = () => {
  Alert.alert(
    'Logout',
    'Are you sure you want to logout?',
    [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Logout', 
        style: 'destructive',
        onPress: performLogout // Calls the function below
      }
    ]
  );
};

const performLogout = async () => {
  try {
    setLoading(true);

    // CRITICAL FIX:
    // We only remove the 'IS_LOGGED_IN' key.
    // This keeps 'USER_DATA' (your name/email) safe in storage.
    await StorageService.removeItem(StorageKeys.IS_LOGGED_IN);
    
    // Optional: Add a tiny delay so the loading spinner is visible for a moment
    await new Promise(resolve => setTimeout(resolve, 500));

    // Reset navigation stack so user can't swipe back to the app
    navigation.reset({
      index: 0,
      routes: [{ name: 'Welcome' }], // Or change to 'Login' if you prefer
    });
    
    // Note: I removed the success Alert here. 
    // Seeing the Welcome screen is enough confirmation for the user.

  } catch (error) {
    console.error('Error during logout:', error);
    Alert.alert('Error', 'Failed to logout. Please try again.');
  } finally {
    setLoading(false);
  }
  };

  const handleSwitchAccount = () => {
    Alert.alert(
      'Switch Account Type',
      'Do you want to switch to Repair Person account?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Switch', 
          onPress: async () => {
            try {
              setLoading(true);
              const updatedUser = { ...userData, userType: 'repairer' };
              setUserData(updatedUser);
              await AsyncStorage.setItem('userData', JSON.stringify(updatedUser));
              
              // Navigate to repairer app
              navigation.reset({
                index: 0,
                routes: [{ name: 'RepairerApp' }],
              });
            } catch (error) {
              console.error('Error switching account:', error);
              Alert.alert('Error', 'Failed to switch account. Please try again.');
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  const handleEditField = (field, value) => {
    setEditingField(field);
    setEditValue(value);
    setEditModalVisible(true);
  };

  const saveEditedField = async () => {
    try {
      const updatedUser = { ...userData, [editingField]: editValue };
      setUserData(updatedUser);
      await AsyncStorage.setItem('userData', JSON.stringify(updatedUser));
      setEditModalVisible(false);
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error) {
      console.error('Error saving data:', error);
      Alert.alert('Error', 'Failed to update profile.');
    }
  };

  const handleMenuPress = (item) => {
    switch(item.name) {
      case 'Personal Information':
        navigation.navigate('PersonalInfo', { userData });
        break;
      case 'My Addresses':
        navigation.navigate('MyAddresses');
        break;
      case 'Transaction History':
        navigation.navigate('TransactionHistory');
        break;
      case 'Subscription':
        navigation.navigate('Subscription');
        break;
      case 'Language':
        setLanguageModalVisible(true);
        break;
      case 'Help & Support':
        Alert.alert(
          'Help & Support',
          'We\'re here to help!\n\n📞 Call: +63 900 123 4567\n✉️ Email: support@fixmate.com\n🕒 Hours: 24/7\n\nYou can also visit our help center for FAQs and guides.',
          [
            { text: 'Call Support', onPress: () => console.log('Call support') },
            { text: 'Email Support', onPress: () => console.log('Email support') },
            { text: 'OK' }
          ]
        );
        break;
      case 'About':
        Alert.alert(
          'About FixMate',
          'FixMate v1.0.0\n\nYour trusted partner for home services and repairs. Connecting customers with skilled professionals since 2024.\n\n© 2024 FixMate. All rights reserved.',
          [{ text: 'OK' }]
        );
        break;
      case 'Terms and Conditions':
        navigation.navigate('TermsAndConditions');
        break;
      case 'Privacy Policy':
        navigation.navigate('PrivacyPolicy');
        break;
      default:
        if (item.type === 'toggle') {
          item.onToggle(!item.value);
          savePreferences();
        }
    }
  };

  const selectLanguage = (language) => {
    setSelectedLanguage(language);
    setLanguageModalVisible(false);
    savePreferences();
    Alert.alert('Language Changed', `App language set to ${language}`);
  };

  const renderMenuItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.menuItem}
      onPress={() => handleMenuPress(item)}
    >
      <View style={styles.menuItemLeft}>
        <Ionicons name={item.icon} size={24} color="#007AFF" style={styles.menuIcon} />
        <View style={styles.menuTextContainer}>
          <Text style={styles.menuText}>{item.name}</Text>
          <Text style={styles.menuDescription}>{item.description}</Text>
        </View>
      </View>
      
      <View style={styles.menuItemRight}>
        {item.badge && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{item.badge}</Text>
          </View>
        )}
        {item.value && item.type !== 'toggle' && (
          <Text style={styles.menuValue}>{item.value}</Text>
        )}
        {item.type === 'toggle' ? (
          <Switch
            value={item.value}
            onValueChange={(value) => {
              item.onToggle(value);
              savePreferences();
            }}
            trackColor={{ false: '#767577', true: '#81b0ff' }}
            thumbColor={item.value ? '#007AFF' : '#f4f3f4'}
          />
        ) : (
          <Ionicons name="chevron-forward" size={20} color="#999" />
        )}
      </View>
    </TouchableOpacity>
  );

  const EditModal = () => (
    <Modal
      visible={editModalVisible}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setEditModalVisible(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Edit {editingField}</Text>
          <TextInput
            style={styles.modalInput}
            value={editValue}
            onChangeText={setEditValue}
            placeholder={`Enter your ${editingField.toLowerCase()}`}
          />
          <View style={styles.modalButtons}>
            <TouchableOpacity 
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => setEditModalVisible(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.modalButton, styles.saveButton]}
              onPress={saveEditedField}
            >
              <Text style={styles.saveButtonText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  const LanguageModal = () => (
    <Modal
      visible={languageModalVisible}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setLanguageModalVisible(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Select Language</Text>
          <ScrollView>
            {languages.map((lang) => (
              <TouchableOpacity
                key={lang.code}
                style={[
                  styles.languageItem,
                  selectedLanguage === lang.name && styles.selectedLanguageItem
                ]}
                onPress={() => selectLanguage(lang.name)}
              >
                <Text style={[
                  styles.languageText,
                  selectedLanguage === lang.name && styles.selectedLanguageText
                ]}>
                  {lang.name}
                </Text>
                {selectedLanguage === lang.name && (
                  <Ionicons name="checkmark" size={20} color="#007AFF" />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
          <TouchableOpacity 
            style={styles.modalButton}
            onPress={() => setLanguageModalVisible(false)}
          >
            <Text style={styles.cancelButtonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Profile Section */}
      <View style={styles.profileSection}>
        <View style={styles.avatarContainer}>
          <Text style={styles.avatar}>
            {getInitials(userData?.name)}
          </Text>
        </View>
        <Text style={styles.profileName}>{userData?.name || 'User'}</Text>
        <Text style={styles.profileEmail}>{userData?.email || 'No email set'}</Text>
        
        <View style={styles.profileActions}>
          <TouchableOpacity 
            style={styles.editButton}
            onPress={() => handleEditField('name', userData.name)}
          >
            <Ionicons name="pencil" size={16} color="#007AFF" />
            <Text style={styles.editButtonText}>Edit Profile</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.switchAccountButton} onPress={handleSwitchAccount}>
            <Text style={styles.switchAccountText}>
              Switch to {userData?.userType === 'customer' ? 'Repairer' : 'Customer'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Menu Items */}
      <FlatList
        data={menuItems}
        keyExtractor={item => item.id}
        renderItem={renderMenuItem}
        style={styles.menuList}
        showsVerticalScrollIndicator={false}
      />

      {/* Logout Section */}
      <View style={styles.logoutSection}>
        <TouchableOpacity 
          style={styles.logoutButton}
          onPress={handleLogout}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              <Ionicons name="log-out-outline" size={20} color="#fff" />
              <Text style={styles.logoutButtonText}>Logout</Text>
            </>
          )}
        </TouchableOpacity>
        
        <Text style={styles.versionText}>FixMate v1.0.0</Text>
      </View>

      {/* Modals */}
      <EditModal />
      <LanguageModal />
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
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  profileSection: {
    alignItems: 'center',
    padding: width * 0.06,
    backgroundColor: '#77A7D6',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: '#77A7D6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 10,
  },
  avatarContainer: {
    width: width * 0.22,
    height: width * 0.22,
    borderRadius: width * 0.11,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: height * 0.02,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  avatar: {
    fontSize: width * 0.07,
    fontWeight: 'bold',
    color: '#fff',
  },
  profileName: {
    fontSize: width * 0.06,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: height * 0.005,
    textAlign: 'center',
  },
  profileEmail: {
    fontSize: width * 0.04,
    color: '#666',
    marginBottom: height * 0.02,
    textAlign: 'center',
  },
  profileActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFBD59',
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.01,
    borderRadius: width * 0.02,
    gap: 5,
  },
  editButtonText: {
    color: '#051766ff',
    fontSize: width * 0.035,
    fontWeight: '600',
  },
  switchAccountButton: {
    backgroundColor: '#FFBD59',
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.01,
    borderRadius: width * 0.02,
    borderWidth: 1,
    borderColor: '#FFBD59',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  switchAccountText: {
    color: '#051766ff',
    fontSize: width * 0.035,
    fontWeight: '600',
  },
  menuList: {
    flex: 1,
    marginBottom: 10,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: width * 0.06,
    paddingVertical: height * 0.02,
    backgroundColor: '#77A7D6',
    borderBottomWidth: 1,
    borderBottomColor: '#17518bff',
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuIcon: {
    marginRight: width * 0.04,
    width: 24,
  },
  menuTextContainer: {
    flex: 1,
  },
  menuText: {
    fontSize: width * 0.042,
    color: '#333',
    fontWeight: '500',
    marginBottom: 2,
  },
  menuDescription: {
    fontSize: width * 0.033,
    color: '#666',
  },
  menuItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  menuValue: {
    fontSize: width * 0.035,
    color: '#666',
    marginRight: 5,
  },
  badge: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: width * 0.03,
    color: '#333',
    fontWeight: 'bold',
  },
  logoutSection: {
    padding: width * 0.06,
    backgroundColor: '#77A7D6',
    borderTopWidth: 1,
    borderTopColor: '#77A7D6',
  },
  logoutButton: {
    backgroundColor: '#FF3B30',
    paddingVertical: height * 0.018,
    borderRadius: width * 0.03,
    alignItems: 'center',
    marginBottom: height * 0.02,
    shadowColor: '#FF3B30',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: width * 0.045,
    fontWeight: 'bold',
  },
  versionText: {
    fontSize: width * 0.035,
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
  modalTitle: {
    fontSize: width * 0.05,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: height * 0.02,
    textAlign: 'center',
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: width * 0.03,
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.015,
    fontSize: width * 0.04,
    backgroundColor: '#f8f8f8',
    marginBottom: height * 0.02,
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
  languageItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: height * 0.02,
    paddingHorizontal: width * 0.04,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  selectedLanguageItem: {
    backgroundColor: '#e6f2ff',
    borderRadius: width * 0.02,
  },
  languageText: {
    fontSize: width * 0.04,
    color: '#333',
  },
  selectedLanguageText: {
    color: '#007AFF',
    fontWeight: '600',
  },
});

export default Settings;