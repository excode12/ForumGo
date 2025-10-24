// Network Diagnostics Utility
export const testNetworkConnectivity = async (): Promise<{
  basicConnectivity: boolean;
  firebaseConnectivity: boolean;
  googleConnectivity: boolean;
  recommendations: string[];
}> => {
  const results = {
    basicConnectivity: false,
    firebaseConnectivity: false,
    googleConnectivity: false,
    recommendations: [] as string[]
  };

  try {
    // Test 1: Basic internet connectivity
    console.log('🌐 Testing basic internet connectivity...');
    const googleResponse = await fetch('https://www.google.com', { 
      method: 'HEAD',
      mode: 'no-cors'
    });
    results.basicConnectivity = true;
    console.log('✅ Basic internet connectivity: OK');
  } catch (error) {
    console.log('❌ Basic internet connectivity: FAILED');
    results.recommendations.push('Check your internet connection');
  }

  try {
    // Test 2: Google services connectivity
    console.log('🌐 Testing Google services connectivity...');
    const googleServicesResponse = await fetch('https://www.googleapis.com', { 
      method: 'HEAD',
      mode: 'no-cors'
    });
    results.googleConnectivity = true;
    console.log('✅ Google services connectivity: OK');
  } catch (error) {
    console.log('❌ Google services connectivity: FAILED');
    results.recommendations.push('Google services may be blocked by your network');
  }

  try {
    // Test 3: Firebase domain accessibility
    console.log('🌐 Testing Firebase domain accessibility...');
    const firebaseResponse = await fetch('https://forumgo-4f37d.firebaseapp.com', { 
      method: 'HEAD',
      mode: 'no-cors'
    });
    results.firebaseConnectivity = true;
    console.log('✅ Firebase domain accessibility: OK');
  } catch (error) {
    console.log('❌ Firebase domain accessibility: FAILED');
    results.recommendations.push('Firebase domain may be blocked by your network');
    results.recommendations.push('Try using a different network (mobile data vs WiFi)');
    results.recommendations.push('Check if your network blocks Firebase domains');
  }

  // Add general recommendations
  if (!results.basicConnectivity) {
    results.recommendations.push('Check your internet connection');
    results.recommendations.push('Try switching networks');
  }

  if (!results.firebaseConnectivity && results.basicConnectivity) {
    results.recommendations.push('Your network may be blocking Firebase');
    results.recommendations.push('Try using mobile data instead of WiFi');
    results.recommendations.push('Contact your network administrator');
  }

  return results;
};

export const getNetworkRecommendations = (results: any): string[] => {
  const recommendations: string[] = [];

  if (!results.basicConnectivity) {
    recommendations.push('🔧 Check your internet connection');
    recommendations.push('📱 Try switching from WiFi to mobile data');
    recommendations.push('🔄 Restart your router/modem');
  }

  if (!results.firebaseConnectivity && results.basicConnectivity) {
    recommendations.push('🚫 Your network may be blocking Firebase');
    recommendations.push('📱 Try using mobile data instead of WiFi');
    recommendations.push('🏢 Contact your network administrator');
    recommendations.push('🌐 Try a different network (public WiFi, mobile hotspot)');
  }

  if (results.basicConnectivity && results.firebaseConnectivity) {
    recommendations.push('✅ Network connectivity looks good');
    recommendations.push('🔍 Check Firebase project configuration');
  }

  return recommendations;
};

