// Simple Network Connectivity Test
export const testBasicConnectivity = async (): Promise<boolean> => {
  try {
    console.log('🌐 Testing basic network connectivity...');
    
    // Simple fetch test to a reliable endpoint
    const response = await fetch('https://www.google.com', {
      method: 'HEAD',
      mode: 'no-cors',
      cache: 'no-cache'
    });
    
    console.log('✅ Basic network connectivity test passed');
    return true;
  } catch (error) {
    console.error('❌ Basic network connectivity test failed:', error);
    return false;
  }
};

export const testFirebaseDomain = async (): Promise<boolean> => {
  try {
    console.log('🔥 Testing Firebase domain accessibility...');
    
    // Test if we can reach Firebase domain
    const response = await fetch('https://forumgo-4f37d.firebaseapp.com', {
      method: 'HEAD',
      mode: 'no-cors',
      cache: 'no-cache'
    });
    
    console.log('✅ Firebase domain accessibility test passed');
    return true;
  } catch (error) {
    console.error('❌ Firebase domain accessibility test failed:', error);
    return false;
  }
};

