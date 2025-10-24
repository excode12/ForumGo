// Network Status Hook - Expo Compatible
import { useState, useEffect } from 'react';

export interface NetworkStatus {
  isConnected: boolean;
  isInternetReachable: boolean;
  connectionType: string | null;
  isOnline: boolean;
}

export const useNetworkStatus = (): NetworkStatus => {
  const [networkStatus, setNetworkStatus] = useState<NetworkStatus>({
    isConnected: true,
    isInternetReachable: true,
    connectionType: 'unknown',
    isOnline: true,
  });

  useEffect(() => {
    // Simple network detection using fetch
    const checkNetworkStatus = async () => {
      try {
        // Test basic connectivity
        const response = await fetch('https://www.google.com', { 
          method: 'HEAD',
          mode: 'no-cors'
        });
        
        setNetworkStatus({
          isConnected: true,
          isInternetReachable: true,
          connectionType: 'wifi',
          isOnline: true,
        });
        
        console.log('🌐 Network Status: Online');
      } catch (error) {
        setNetworkStatus({
          isConnected: false,
          isInternetReachable: false,
          connectionType: 'none',
          isOnline: false,
        });
        
        console.log('🌐 Network Status: Offline');
      }
    };

    // Check network status immediately
    checkNetworkStatus();

    // Check network status periodically
    const interval = setInterval(checkNetworkStatus, 5000);

    return () => {
      clearInterval(interval);
    };
  }, []);

  return networkStatus;
};

export default useNetworkStatus;
