// src/utils/storage.js
import AsyncStorage from '@react-native-async-storage/async-storage';

export const StorageKeys = {
  USER_DATA: 'userData',
  USER_PREFERENCES: 'userPreferences',
  REPAIRER_PROFILE: 'repairerProfile',
  COMPLETED_JOBS: 'completedJobs',
  BOOKINGS: 'bookings',
  TRANSACTIONS: 'repairerTransactions',
  FIRST_LAUNCH: 'hasLaunched'
};

export const StorageService = {
  USER_DATA: 'userData',
  IS_LOGGED_IN: 'isLoggedIn',
  // Save data
  async setItem(key, value) {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`Error saving ${key}:`, error);
      return false;
    }
    
    
  },

  // Get data
  async getItem(key) {
    try {
      const value = await AsyncStorage.getItem(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error(`Error reading ${key}:`, error);
      return null;
    }
  },

  // Remove data
  async removeItem(key) {
    try {
      await AsyncStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`Error removing ${key}:`, error);
      return false;
    }
  },

  // Clear all app data
  async clearAll() {
    try {
      await AsyncStorage.multiRemove(Object.values(StorageKeys));
      return true;
    } catch (error) {
      console.error('Error clearing storage:', error);
      return false;
    }
  },

  // Get multiple items
  async getMultiple(keys) {
    try {
      const values = await AsyncStorage.multiGet(keys);
      return values.reduce((acc, [key, value]) => {
        acc[key] = value ? JSON.parse(value) : null;
        return acc;
      }, {});
    } catch (error) {
      console.error('Error reading multiple items:', error);
      return {};
    }
  }
};