// Network Status Indicator Component
import React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faWifi, faWifiSlash, faExclamationTriangle } from '@fortawesome/free-solid-svg-icons';
import { NetworkStatus } from '../../hooks/useNetworkStatus';

interface NetworkStatusIndicatorProps {
  networkStatus: NetworkStatus;
  showDetails?: boolean;
}

const NetworkStatusIndicator: React.FC<NetworkStatusIndicatorProps> = ({ 
  networkStatus, 
  showDetails = false 
}) => {
  const { isOnline, isConnected, isInternetReachable, connectionType } = networkStatus;

  const getStatusColor = () => {
    if (isOnline) return '#4CAF50'; // Green
    if (isConnected && !isInternetReachable) return '#FF9800'; // Orange
    return '#F44336'; // Red
  };

  const getStatusIcon = () => {
    if (isOnline) return faWifi;
    if (isConnected && !isInternetReachable) return faExclamationTriangle;
    return faWifiSlash;
  };

  const getStatusText = () => {
    if (isOnline) return 'Online';
    if (isConnected && !isInternetReachable) return 'Connected (No Internet)';
    return 'Offline';
  };

  const getConnectionDetails = () => {
    if (isOnline) {
      return connectionType ? `Connected via ${connectionType}` : 'Connected';
    }
    return 'No connection';
  };

  return (
    <View style={[styles.container, { backgroundColor: getStatusColor() }]}>
      <FontAwesomeIcon 
        icon={getStatusIcon()} 
        size={16} 
        color="white" 
        style={styles.icon}
      />
      <Text style={styles.statusText}>{getStatusText()}</Text>
      {showDetails && (
        <Text style={styles.detailsText}>{getConnectionDetails()}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  icon: {
    marginRight: 8,
  },
  statusText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  detailsText: {
    color: 'white',
    fontSize: 12,
    marginLeft: 8,
    opacity: 0.8,
  },
});

export default NetworkStatusIndicator;
