import AsyncStorage from '@react-native-async-storage/async-storage';

export const StorageKeys = {
  CUSTOMER_DATA: 'customerData',
  REPAIRER_DATA: 'repairerData',
  USER_PREFERENCES: 'userPreferences',
  REPAIRER_PROFILE: 'repairerProfile',
  COMPLETED_JOBS: 'completedJobs',
  BOOKINGS: 'bookings',
  TRANSACTIONS: 'repairerTransactions',
  FIRST_LAUNCH: 'hasLaunched',
  IS_LOGGED_IN: 'isLoggedIn',
  CURRENT_USER_TYPE: 'currentUserType',
  ADMIN_DATA: 'adminData',
  WITHDRAWAL_REQUESTS: 'withdrawalRequests',
  APP_BALANCE: 'appBalance',
  ALL_USERS: 'allUsers',
  ACTIVE_BOOKINGS: 'activeBookings',
  REPAIRER_REVIEWS: 'repairerReviews'
};


// Add this to your userStorage.js
export const debugUserStorage = async () => {
  try {
    console.log('🔍 DEBUG STORAGE CONTENTS:');
    
    const customerData = await StorageService.getItem(StorageKeys.CUSTOMER_DATA);
    const repairerData = await StorageService.getItem(StorageKeys.REPAIRER_DATA);
    const currentUserType = await StorageService.getItem(StorageKeys.CURRENT_USER_TYPE);
    const isLoggedIn = await StorageService.getItem(StorageKeys.IS_LOGGED_IN);
    
    console.log('👤 Customer Data:', customerData);
    console.log('🔧 Repairer Data:', repairerData);
    console.log('🎯 Current User Type:', currentUserType);
    console.log('🔐 Is Logged In:', isLoggedIn);
    
    return { customerData, repairerData, currentUserType, isLoggedIn };
  } catch (error) {
    console.error('Debug storage error:', error);
  }
};

export const StorageService = {
  async setItem(key, value) {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`Error saving ${key}:`, error);
      return false;
    }
  },

  async getItem(key) {
    try {
      const value = await AsyncStorage.getItem(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error(`Error reading ${key}:`, error);
      return null;
    }
  },

  async removeItem(key) {
    try {
      await AsyncStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`Error removing ${key}:`, error);
      return false;
    }
  },

  async clearAll() {
    try {
      await AsyncStorage.multiRemove(Object.values(StorageKeys));
      return true;
    } catch (error) {
      console.error('Error clearing storage:', error);
      return false;
    }
  },
  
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

// ==================== USER MANAGEMENT ====================
export const getAllUsers = async () => {
  try {
    const users = await StorageService.getItem(StorageKeys.ALL_USERS);
    if (!users) {
      // Return default users if none exist
      const defaultUsers = [
        {
          id: 'user001',
          name: 'Alice Johnson',
          email: 'alice@example.com',
          userType: 'customer',
          joinDate: '2024-01-10',
          totalBookings: 3
        },
        {
          id: 'user002',
          name: 'Bob Smith',
          email: 'bob@example.com',
          userType: 'customer',
          joinDate: '2024-01-08',
          totalBookings: 1
        },
        {
          id: 'user003',
          name: 'John TechMaster',
          email: 'john.tech@example.com',
          userType: 'repairer',
          expertise: ['Electronics', 'Appliances'],
          joinDate: '2024-01-05',
          totalJobs: 12,
          rating: 4.8
        }
      ];
      await StorageService.setItem(StorageKeys.ALL_USERS, defaultUsers);
      return defaultUsers;
    }
    return users;
  } catch (error) {
    console.error('Error getting all users:', error);
    return [];
  }
};

export const saveUserData = async (userData) => {
  try {
    const userWithId = {
      ...userData,
      id: userData.id || `user_${Date.now()}`,
      isLoggedIn: true,
      lastLogin: new Date().toISOString()
    };
    
    console.log('💾 Saving user data for:', userData.userType);
    
    // Save to separate storage based on user type
    let userSaved;
    if (userData.userType === 'customer') {
      userSaved = await StorageService.setItem(StorageKeys.CUSTOMER_DATA, userWithId);
    } else {
      userSaved = await StorageService.setItem(StorageKeys.REPAIRER_DATA, userWithId);
    }
    
    if (!userSaved) {
      throw new Error('Failed to save user data to storage');
    }
    
    // Also save current user type
    await StorageService.setItem(StorageKeys.CURRENT_USER_TYPE, userData.userType);
    
    // Also add to all users list (for admin purposes)
    const allUsers = await getAllUsers();
    const existingUserIndex = allUsers.findIndex(u => u.email === userData.email);
    
    if (existingUserIndex >= 0) {
      allUsers[existingUserIndex] = userWithId;
    } else {
      allUsers.push(userWithId);
    }
    
    await StorageService.setItem(StorageKeys.ALL_USERS, allUsers);
    await StorageService.setItem(StorageKeys.IS_LOGGED_IN, true);
    
    console.log('✅ User data saved successfully for:', userData.userType);
    return true;
  } catch (error) {
    console.error('❌ Error saving user data:', error);
    return false;
  }
};

export const getUserData = async () => {
  try {
    // First check which user type is currently logged in
    const currentUserType = await StorageService.getItem(StorageKeys.CURRENT_USER_TYPE);
    
    if (!currentUserType) {
      console.log('ℹ️ No current user type found');
      return null;
    }
    
    console.log('🔍 Getting user data for:', currentUserType);
    
    // Get data from the appropriate storage
    if (currentUserType === 'customer') {
      return await StorageService.getItem(StorageKeys.CUSTOMER_DATA);
    } else {
      return await StorageService.getItem(StorageKeys.REPAIRER_DATA);
    }
  } catch (error) {
    console.error('❌ Error getting user data:', error);
    return null;
  }
};

export const getUserDataByType = async (userType) => {
  try {
    console.log('🔍 Getting user data for type:', userType);
    
    if (userType === 'customer') {
      return await StorageService.getItem(StorageKeys.CUSTOMER_DATA);
    } else {
      return await StorageService.getItem(StorageKeys.REPAIRER_DATA);
    }
  } catch (error) {
    console.error('❌ Error getting user data by type:', error);
    return null;
  }
};

// Also update clearUserData to be more specific about what it clears
export const clearUserData = async () => {
  try {
    const currentUserType = await getCurrentUserType();
    
    // Only clear the data for the currently logged-in user type if you really want to
    // But typically you don't want to do this on normal logout
    if (currentUserType === 'customer') {
      await StorageService.removeItem(StorageKeys.CUSTOMER_DATA);
    } else if (currentUserType === 'repairer') {
      await StorageService.removeItem(StorageKeys.REPAIRER_DATA);
    }
    
    await StorageService.setItem(StorageKeys.IS_LOGGED_IN, false);
    await StorageService.removeItem(StorageKeys.CURRENT_USER_TYPE);
    
    console.log('✅ User data cleared for:', currentUserType);
    return true;
  } catch (error) {
    console.error('❌ Error clearing user data:', error);
    return false;
  }
};

export const isUserLoggedIn = async () => {
  return await StorageService.getItem(StorageKeys.IS_LOGGED_IN);
};

export const getCurrentUserType = async () => {
  return await StorageService.getItem(StorageKeys.CURRENT_USER_TYPE);
};

// ==================== LOGIN SESSION ====================
// In userStorage.js, update these functions:


// Add this to userStorage.js
export const checkUserExists = async (email, userType) => {
  try {
    const userData = await getUserDataByType(userType);
    return userData && userData.email === email.toLowerCase();
  } catch (error) {
    console.error('Error checking user existence:', error);
    return false;
  }
};

export const validateLogin = async (email, password, userType) => {
  try {
    const userData = await getUserDataByType(userType);
    
    if (!userData) {
      return { success: false, error: 'No account found for this user type' };
    }
    
    if (userData.email !== email.toLowerCase()) {
      return { success: false, error: 'Email not found' };
    }
    
    if (userData.password !== password) {
      return { success: false, error: 'Incorrect password' };
    }
    
    if (userData.userType !== userType) {
      return { success: false, error: 'Wrong account type' };
    }
    
    return { success: true, userData };
  } catch (error) {
    console.error('Error validating login:', error);
    return { success: false, error: 'Login validation failed' };
  }
};

export const loginUserSession = async (email, userType) => {
  try {
    console.log('🔐 Starting login session for:', email, 'as:', userType);
    
    // Get user data from the appropriate storage
    const userData = await getUserDataByType(userType);
    
    if (userData && userData.email === email.toLowerCase()) {
      console.log('✅ User found:', userData.name);
      
      // Update user data with login info
      const updatedUser = {
        ...userData,
        lastLogin: new Date().toISOString(),
        isLoggedIn: true
      };
      
      // Save the updated user data
      if (userType === 'customer') {
        await StorageService.setItem(StorageKeys.CUSTOMER_DATA, updatedUser);
      } else {
        await StorageService.setItem(StorageKeys.REPAIRER_DATA, updatedUser);
      }
      
      // Set session flags
      await StorageService.setItem(StorageKeys.IS_LOGGED_IN, true);
      await StorageService.setItem(StorageKeys.CURRENT_USER_TYPE, userType);
      
      console.log('✅ Login session created successfully');
      return true;
    }
    
    console.log('❌ User not found or email mismatch');
    return false;
  } catch (error) {
    console.error('❌ Error creating login session:', error);
    return false;
  }
};

export const logoutUserSession = async () => {
  try {
    const currentUserType = await getCurrentUserType();
    
    if (currentUserType) {
      // Only update login status, DON'T remove user data
      const userData = await getUserDataByType(currentUserType);
      if (userData) {
        // Update user data to set isLoggedIn to false, but keep all other data
        const updatedUser = {
          ...userData,
          isLoggedIn: false,
          lastLogout: new Date().toISOString()
        };
        
        // Save the updated user data back to storage
        if (currentUserType === 'customer') {
          await StorageService.setItem(StorageKeys.CUSTOMER_DATA, updatedUser);
        } else {
          await StorageService.setItem(StorageKeys.REPAIRER_DATA, updatedUser);
        }
      }
    }
    
    // Only clear the session flags, not the user data
    await StorageService.setItem(StorageKeys.IS_LOGGED_IN, false);
    await StorageService.removeItem(StorageKeys.CURRENT_USER_TYPE);
    
    console.log('✅ Logout successful - user data preserved');
    return true;
  } catch (error) {
    console.error('❌ Error during logout:', error);
    return false;
  }
};

// ==================== ADMIN FUNCTIONS ====================
export const getAdminData = async () => {
  const adminData = await StorageService.getItem(StorageKeys.ADMIN_DATA);
  if (!adminData) {
    const defaultAdmin = {
      id: 'admin001',
      email: 'admin@fixmate.com',
      password: 'admin123',
      name: 'FixMate Administrator',
      role: 'admin',
      createdAt: new Date().toISOString()
    };
    await saveAdminData(defaultAdmin);
    return defaultAdmin;
  }
  return adminData;
};

export const saveAdminData = async (adminData) => {
  return await StorageService.setItem(StorageKeys.ADMIN_DATA, adminData);
};

export const getWithdrawalRequests = async () => {
  const requests = await StorageService.getItem(StorageKeys.WITHDRAWAL_REQUESTS);
  if (!requests) {
    const defaultRequests = [
      {
        id: '1',
        repairerName: 'John TechMaster',
        repairerId: 'rep001',
        amount: 850,
        method: 'Bank Transfer',
        accountInfo: '****1234',
        status: 'pending',
        createdAt: '2024-01-15T10:30:00Z'
      }
    ];
    await StorageService.setItem(StorageKeys.WITHDRAWAL_REQUESTS, defaultRequests);
    return defaultRequests;
  }
  return requests;
};

export const saveWithdrawalRequest = async (request) => {
  const requests = await getWithdrawalRequests();
  requests.push({
    id: Date.now().toString(),
    ...request,
    status: 'pending',
    createdAt: new Date().toISOString()
  });
  return await StorageService.setItem(StorageKeys.WITHDRAWAL_REQUESTS, requests);
};

export const updateWithdrawalRequest = async (requestId, updates) => {
  const requests = await getWithdrawalRequests();
  const requestIndex = requests.findIndex(r => r.id === requestId);
  
  if (requestIndex >= 0) {
    requests[requestIndex] = { ...requests[requestIndex], ...updates };
    await StorageService.setItem(StorageKeys.WITHDRAWAL_REQUESTS, requests);
    return true;
  }
  return false;
};

export const getAppBalance = async () => {
  const balance = await StorageService.getItem(StorageKeys.APP_BALANCE);
  if (!balance) {
    const defaultBalance = {
      totalRevenue: 25480,
      availableBalance: 15200,
      pendingWithdrawals: 3280,
      completedWithdrawals: 7000,
      monthlyRevenue: 5240,
      totalUsers: 47
    };
    await StorageService.setItem(StorageKeys.APP_BALANCE, defaultBalance);
    return defaultBalance;
  }
  return balance;
};

export const updateAppBalance = async (updates) => {
  const currentBalance = await getAppBalance();
  const updatedBalance = { ...currentBalance, ...updates };
  return await StorageService.setItem(StorageKeys.APP_BALANCE, updatedBalance);
};

// ==================== INITIALIZATION ====================
export const initializeAppData = async () => {
  try {
    console.log('🔄 Initializing app data...');
    
    // Initialize all data
    await getAdminData();
    await getAppBalance();
    await getWithdrawalRequests();
    await getAllUsers();
    
    console.log('✅ App data initialized successfully');
    return true;
  } catch (error) {
    console.error('❌ Error initializing app data:', error);
    return false;
  }
};

// Alias for backward compatibility
export const initializeAdminData = initializeAppData;

// ==================== DEBUG FUNCTIONS ====================
export const debugStorage = async () => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const stores = await AsyncStorage.multiGet(keys);
    
    console.log('📦 CURRENT STORAGE CONTENTS:');
    stores.forEach(([key, value]) => {
      console.log(`🔑 ${key}:`, value ? JSON.parse(value) : 'null');
    });
    
    return stores;
  } catch (error) {
    console.error('Debug storage error:', error);
  }
};