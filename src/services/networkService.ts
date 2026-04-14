import { NetworkStatus } from "@/types";
import * as Network from "expo-network";

/**
 * NetworkService - Monitors device network connectivity
 * Provides real-time network status updates
 */

class NetworkService {
  private listeners: Set<(status: NetworkStatus) => void> = new Set();
  private currentStatus: NetworkStatus = {
    isOnline: true,
    type: "unknown",
    lastCheckedAt: new Date(),
  };

  /**
   * Get current network status
   */
  async getNetworkStatus(): Promise<NetworkStatus> {
  try {
    const networkStateAsync = await Network.getNetworkStateAsync();

    this.currentStatus = {
      isOnline: networkStateAsync.isConnected ?? true,
      type: this.mapNetworkType(networkStateAsync.type),
      lastCheckedAt: new Date(),
    };

    return this.currentStatus;
  } catch (error) {
    console.error('Failed to get network status:', error);
    // Return current status instead of failing
    return this.currentStatus;
  }
}

  /**
   * Map Expo network type to app type
   */
private mapNetworkType(
  type: any
): 'wifi' | 'cellular' | 'unknown' {
  if (!type) return 'unknown';
  
  // Check if Network.NetworkType exists
  const NetworkType = (Network as any).NetworkType;
  
  if (NetworkType && type === NetworkType.WIFI) {
    return 'wifi';
  }
  if (NetworkType && type === NetworkType.CELLULAR) {
    return 'cellular';
  }
  
  return 'unknown';
}
  /**
   * Check if device is online
   */
  async isOnline(): Promise<boolean> {
    const status = await this.getNetworkStatus();
    return status.isOnline;
  }

  /**
   * Get device IP address
   */
  async getIPAddress(): Promise<string | null> {
    try {
      const ipAddress = await Network.getIpAddressAsync();
      return ipAddress;
    } catch (error) {
      console.error("Failed to get IP address:", error);
      return null;
    }
  }

  /**
   * Add listener for network status changes
   * @param callback - Called when status changes
   * @returns Unsubscribe function
   */
  addListener(callback: (status: NetworkStatus) => void): () => void {
    this.listeners.add(callback);
    callback(this.currentStatus);

    return () => {
      this.listeners.delete(callback);
    };
  }

  /**
   * Notify all listeners of status change
   */
  private notifyListeners(): void {
    this.listeners.forEach((listener) => {
      listener(this.currentStatus);
    });
  }

  /**
   * Start monitoring network status
   * @returns Cleanup function
   */
  startMonitoring(): () => void {
    let lastStatus = this.currentStatus.isOnline;

    const interval = setInterval(async () => {
      const status = await this.getNetworkStatus();
      if (status.isOnline !== lastStatus) {
        lastStatus = status.isOnline;
        this.notifyListeners();
      }
    }, 2000);

    return () => {
      clearInterval(interval);
    };
  }

  /**
   * Get current status synchronously
   */
  getCurrentStatus(): NetworkStatus {
    return this.currentStatus;
  }

  /**
   * Wait for network to become available
   * @param maxWaitTime - Max time to wait in ms
   */
  async waitForNetwork(maxWaitTime: number = 30000): Promise<boolean> {
    const startTime = Date.now();

    while (Date.now() - startTime < maxWaitTime) {
      const isOnline = await this.isOnline();
      if (isOnline) {
        return true;
      }
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    return false;
  }

  /**
   * Get network quality assessment
   */
  async getNetworkQuality(): Promise<
    "excellent" | "good" | "poor" | "offline"
  > {
    const status = await this.getNetworkStatus();

    if (!status.isOnline) {
      return "offline";
    }

    if (status.type === "wifi") {
      return "excellent";
    } else if (status.type === "cellular") {
      return "good";
    } else {
      return "poor";
    }
  }

  /**
   * Simulate network condition (for testing)
   */
  setSimulatedNetworkStatus(
    isOnline: boolean,
    type?: "wifi" | "cellular",
  ): void {
    this.currentStatus = {
      isOnline,
      type: type || "unknown",
      lastCheckedAt: new Date(),
    };
    this.notifyListeners();
  }
}

export const networkService = new NetworkService();
