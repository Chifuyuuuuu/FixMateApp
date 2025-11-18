import AsyncStorage from '@react-native-async-storage/async-storage';

export const StorageKeys = {
  USER_DATA: 'userData',
  USER_PREFERENCES: 'userPreferences',
  REPAIRER_PROFILE: 'repairerProfile',
  COMPLETED_JOBS: 'completedJobs',
  BOOKINGS: 'bookings',
  TRANSACTIONS: 'repairerTransactions',
  FIRST_LAUNCH: 'hasLaunched',
  IS_LOGGED_IN: 'isLoggedIn', // <--- ADDED THIS
  ADMIN_DATA: 'adminData', // NEW
  WITHDRAWAL_REQUESTS: 'withdrawalRequests', // NEW
  APP_BALANCE: 'appBalance' // NEW
};

export const StorageService = {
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

  // Clear all app data (WARNING: This deletes everything, including the account name)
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

// Admin Functions
export const getAdminData = async () => {
  // Always return dummy admin data
  return {
    id: 'admin001',
    email: 'admin@fixmate.com',
    password: 'admin123',
    name: 'FixMate Administrator',
    role: 'admin',
    createdAt: new Date().toISOString()
  };
};



export const saveAdminData = async (adminData) => {
  return await StorageService.setItem(StorageKeys.ADMIN_DATA, adminData);
};

export const getWithdrawalRequests = async () => {
  // Dummy withdrawal requests
  return [
    {
      id: '1',
      repairerName: 'John TechMaster',
      repairerId: 'rep001',
      amount: 850,
      method: 'Bank Transfer',
      accountInfo: '****1234',
      status: 'pending',
      createdAt: '2024-01-15T10:30:00Z'
    },
    {
      id: '2',
      repairerName: 'Sarah FixIt',
      repairerId: 'rep002',
      amount: 620,
      method: 'PayPal',
      accountInfo: 'sarah.fix@example.com',
      status: 'pending',
      createdAt: '2024-01-14T14:20:00Z'
    },
    {
      id: '3',
      repairerName: 'Mike RepairPro',
      repairerId: 'rep003',
      amount: 1200,
      method: 'Bank Transfer',
      accountInfo: '****5678',
      status: 'pending',
      createdAt: '2024-01-13T09:15:00Z'
    },
    {
      id: '4',
      repairerName: 'Lisa QuickFix',
      repairerId: 'rep004',
      amount: 450,
      method: 'PayPal',
      accountInfo: 'lisa.quick@example.com',
      status: 'approved',
      createdAt: '2024-01-10T11:00:00Z',
      processedAt: '2024-01-11T09:30:00Z'
    },
    {
      id: '5',
      repairerName: 'David GadgetRepair',
      repairerId: 'rep005',
      amount: 910,
      method: 'Bank Transfer',
      accountInfo: '****9012',
      status: 'rejected',
      createdAt: '2024-01-08T16:45:00Z',
      processedAt: '2024-01-09T10:15:00Z'
    }
  ];
};
export const getAllUsers = async () => {
  // Dummy users data
  return [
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
    },
    {
      id: 'user004',
      name: 'Sarah FixIt',
      email: 'sarah.fix@example.com',
      userType: 'repairer',
      expertise: ['Plumbing', 'Structural'],
      joinDate: '2024-01-03',
      totalJobs: 8,
      rating: 4.9
    },
    {
      id: 'user005',
      name: 'Mike RepairPro',
      email: 'mike.repair@example.com',
      userType: 'repairer',
      expertise: ['Vehicles', 'Electrical'],
      joinDate: '2024-01-02',
      totalJobs: 15,
      rating: 4.7
    },
    {
      id: 'user006',
      name: 'Carol Davis',
      email: 'carol@example.com',
      userType: 'customer',
      joinDate: '2024-01-12',
      totalBookings: 2
    },
    {
      id: 'user007',
      name: 'Lisa QuickFix',
      email: 'lisa.quick@example.com',
      userType: 'repairer',
      expertise: ['Appliances', 'Electronics'],
      joinDate: '2024-01-01',
      totalJobs: 20,
      rating: 4.9
    }
  ];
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
  // For demo purposes, we'll just return success
  console.log(`Updating withdrawal ${requestId}:`, updates);
  return true;
};


export const getAppBalance = async () => {
  // Dummy balance data
  return {
    totalRevenue: 25480,
    availableBalance: 15200,
    pendingWithdrawals: 3280,
    completedWithdrawals: 7000,
    monthlyRevenue: 5240,
    totalUsers: 47
  };
};

export const updateAppBalance = async (updates) => {
  // For demo purposes, we'll just return success
  console.log('Updating app balance:', updates);
  return true;
};



// Initialize admin data (call this when app starts)
export const initializeAdminData = async () => {
  try {
    const existingAdmin = await getAdminData();
    if (!existingAdmin) {
      console.log('🔄 Initializing admin data...');
      const adminData = {
        id: 'admin001',
        email: 'admin@fixmate.com',
        password: 'admin123',
        name: 'FixMate Administrator',
        role: 'admin',
        createdAt: new Date().toISOString()
      };
      await saveAdminData(adminData);
      
      // Initialize app balance
      await updateAppBalance({
        totalRevenue: 10000,
        availableBalance: 8500,
        pendingWithdrawals: 1500,
        completedWithdrawals: 5000
      });
      
      console.log('✅ Admin data initialized successfully');
    } else {
      console.log('ℹ️ Admin data already exists');
    }
  } catch (error) {
    console.error('❌ Error initializing admin data:', error);
  }
};

export const loginUserSession = async () => {
  // Simple session management for demo
  return true;
};

export const logoutUserSession = async () => {
  // Simple session management for demo
  return true;
};

// --- HELPER FUNCTIONS ---

// // 1. Save User (Signup)
// export const saveUserData = async (userData) => {
//   return await StorageService.setItem(StorageKeys.USER_DATA, userData);
// };

// // 2. Get User (Login / Home Load)
// export const getUserData = async () => {
//   return await StorageService.getItem(StorageKeys.USER_DATA);
// };

// // 3. Set Session (Login Success)
// export const loginUserSession = async () => {
//   return await StorageService.setItem(StorageKeys.IS_LOGGED_IN, true);
// };

// // 4. Destroy Session (Logout) - ONLY removes the session, keeps the data
// export const logoutUserSession = async () => {
//   return await StorageService.removeItem(StorageKeys.IS_LOGGED_IN);
// };