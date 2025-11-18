// src/hooks/useAppInitialization.js
import { useState, useEffect } from 'react';
import { StorageService } from '../utils/storage';

export const useAppInitialization = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [initialData, setInitialData] = useState(null);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Load all initial data in parallel
        const [userData, preferences, bookings] = await Promise.all([
          StorageService.getItem('userData'),
          StorageService.getItem('userPreferences'),
          StorageService.getItem('bookings')
        ]);

        setInitialData({
          user: userData,
          preferences: preferences || {},
          bookings: bookings || []
        });
      } catch (error) {
        console.error('App initialization error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeApp();
  }, []);

  return { isLoading, initialData };
};