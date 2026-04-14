import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * StorageService - Handles both secure and async storage
 * Secure Store: For sensitive data (tokens, passwords)
 * AsyncStorage: For app data (preferences, cache)
 */
class StorageService {
  // ==================== SECURE STORE ====================
  // For encrypted, sensitive data

  /**
   * Store sensitive data securely
   * @param key - Storage key
   * @param value - Value to store
   */
  async setSecure(key: string, value: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(key, value);
    } catch (error) {
      console.error(`Failed to set secure value for key ${key}:`, error);
      throw error;
    }
  }

  /**
   * Retrieve secure data
   * @param key - Storage key
   * @returns Stored value or null
   */
  async getSecure(key: string): Promise<string | null> {
    try {
      const value = await SecureStore.getItemAsync(key);
      return value;
    } catch (error) {
      console.error(`Failed to get secure value for key ${key}:`, error);
      return null;
    }
  }

  /**
   * Remove secure data
   * @param key - Storage key
   */
  async removeSecure(key: string): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch (error) {
      console.error(`Failed to remove secure value for key ${key}:`, error);
    }
  }

  /**
   * Clear all secure storage
   */
  async clearSecureStore(): Promise<void> {
    try {
      const keysToRemove = ['authToken', 'refreshToken', 'userId'];
      for (const key of keysToRemove) {
        await this.removeSecure(key);
      }
    } catch (error) {
      console.error('Failed to clear secure store:', error);
    }
  }

  // ==================== ASYNC STORAGE ====================
  // For app data (preferences, cache)

  /**
   * Store JSON data
   * @param key - Storage key
   * @param value - Value to store (will be JSON stringified)
   */
  async setAsync<T>(key: string, value: T): Promise<void> {
    try {
      const jsonValue = JSON.stringify(value);
      await AsyncStorage.setItem(key, jsonValue);
    } catch (error) {
      console.error(`Failed to set async value for key ${key}:`, error);
      throw error;
    }
  }

  /**
   * Retrieve JSON data
   * @param key - Storage key
   * @returns Parsed value or null
   */
  async getAsync<T>(key: string): Promise<T | null> {
    try {
      const value = await AsyncStorage.getItem(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error(`Failed to get async value for key ${key}:`, error);
      return null;
    }
  }

  /**
   * Remove async data
   * @param key - Storage key
   */
  async removeAsync(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error(`Failed to remove async value for key ${key}:`, error);
    }
  }

  /**
   * Get all storage keys
   */
  async getAllKeys(): Promise<string[]> {
    try {
      return await AsyncStorage.getAllKeys();
    } catch (error) {
      console.error('Failed to get all async storage keys:', error);
      return [];
    }
  }

  /**
   * Clear specific or all async storage
   * @param keys - Optional specific keys to clear
   */
  async clearAsync(keys?: string[]): Promise<void> {
    try {
      if (keys) {
        await AsyncStorage.multiRemove(keys);
      } else {
        await AsyncStorage.clear();
      }
    } catch (error) {
      console.error('Failed to clear async storage:', error);
    }
  }

  /**
   * Set JSON object (type-safe wrapper)
   */
  async setJSON<T extends object>(key: string, value: T): Promise<void> {
    return this.setAsync(key, value);
  }

  /**
   * Get JSON object (type-safe wrapper)
   */
  async getJSON<T extends object>(key: string): Promise<T | null> {
    return this.getAsync<T>(key);
  }

  /**
   * Clear all app data (both secure and async)
   */
  async clearAllAppData(): Promise<void> {
    try {
      await this.clearSecureStore();
      await this.clearAsync();
    } catch (error) {
      console.error('Failed to clear all app data:', error);
    }
  }

  /**
   * Get storage information
   */
  async getStorageInfo(): Promise<{
    total: number;
    used: number;
    available: number;
  }> {
    try {
      const keys = await this.getAllKeys();
      return {
        total: 0,
        used: keys.length,
        available: 0,
      };
    } catch (error) {
      console.error('Failed to get storage info:', error);
      return {
        total: 0,
        used: 0,
        available: 0,
      };
    }
  }
}

export const storageService = new StorageService();