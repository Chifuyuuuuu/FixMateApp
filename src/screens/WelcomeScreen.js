// src/screens/WelcomeScreen.js
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  useWindowDimensions,
} from 'react-native';
import {
  scale,
  verticalScale,
  moderateScale,
} from 'react-native-size-matters';

const WelcomeScreen = ({ navigation }) => {
  const { width, height } = useWindowDimensions();

  const styles = createStyles(width, height);

  const handleLogin = () => {
    navigation.navigate('Login');
  };

  const handleCustomerSignup = () => {
    navigation.navigate('Signup', { userType: 'customer' });
  };

  const handleRepairerSignup = () => {
    navigation.navigate('Signup', { userType: 'repairer' });
  };

  const handleAdminAccess = () => {
    navigation.navigate('AdminLogin');
  };

  return (
    <View style={styles.container}>
      <View style={styles.background} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          {/* Replaced emoji with custom logo */}
          <View style={styles.logoIconContainer}>
            <Image
              source={require('../../assets/setting.png')} // Your small logo file
              style={styles.logoIcon}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.title}>FixMate</Text>
        </View>
        <Text style={styles.subtitle}>
          "Your trusted repair partner, anytime, anywhere."
        </Text>
      </View>

      {/* Logo */}
      <View style={styles.logoContainer}>
        <View style={styles.logoBackground}>
          <Image
            source={require('../../assets/logo.jpg')}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>
      </View>

      {/* Catchy Text */}
      <View style={styles.catchySection}>
        <Text style={styles.catchyPhrase}>You need fixing? Sign up now!</Text>
        <Text style={styles.catchySubtext}>
          Get instant access to trusted repair professionals in your area
        </Text>
      </View>

      {/* Buttons */}
      <View style={styles.actionSection}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={handleCustomerSignup}
        >
          <Text style={styles.primaryButtonText}>Get Started as Customer</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleRepairerSignup}
        >
          <Text style={styles.offerText}>
            Offer your services?{' '}
            <Text style={styles.offerHighlight}>Join as Repair Person</Text>
          </Text>
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.loginRow}>
          <Text style={styles.loginText}>Already have an account? </Text>
          <TouchableOpacity onPress={handleLogin}>
            <Text style={styles.loginLink}>Sign In</Text>
          </TouchableOpacity>
        </View>
        
        {/* Separate Admin Access */}
        <TouchableOpacity 
          style={styles.adminLink}
          onPress={handleAdminAccess}
        >
          <Text style={styles.adminLinkText}>Admin Access</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const createStyles = (width, height) =>
  StyleSheet.create({
    container: {
      flex: 1,
      padding: moderateScale(20),
      justifyContent: 'space-between',
    },
    background: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: '#77A7D6',
    },
    header: {
      marginTop: verticalScale(40),
    },
    titleContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: verticalScale(12),
    },
    logoIconContainer: {
      width: scale(36),
      height: scale(36),
      marginRight: scale(4),
      justifyContent: 'center',
      alignItems: 'center',
    },
    logoIcon: {
      width: '100%',
      height: '100%',
    },
    title: {
      fontSize: moderateScale(36),
      fontWeight: 'bold',
      color: '#FFFFFF',
    },
    subtitle: {
      fontSize: moderateScale(16),
      color: '#FFFFFF',
      fontWeight: '600',
      lineHeight: moderateScale(22),
      textAlign: 'left',
      backgroundColor: 'rgba(0, 122, 255, 0.1)',
      paddingHorizontal: scale(12),
      paddingVertical: verticalScale(8),
      borderRadius: scale(8),
      borderLeftWidth: 4,
      borderLeftColor: '#69acf3ff',
    },
    logoContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      marginVertical: verticalScale(20),
    },
    logoBackground: {
      width: scale(220),
      height: scale(220),
      borderRadius: scale(110),
      backgroundColor: '#fff',
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 3,
      borderColor: '#69acf3ff',
      elevation: 8,
      shadowColor: '#77A7E0',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.3,
      shadowRadius: 12,
    },
    logo: {
      width: '100%',
      height: '100%',
      borderRadius: scale(110),
    },
    catchySection: {
      alignItems: 'center',
      marginVertical: verticalScale(12),
      paddingHorizontal: scale(30),
    },
    catchyPhrase: {
      fontSize: moderateScale(20),
      fontWeight: 'bold',
      color: '#FFFFFF',
      textAlign: 'center',
      marginBottom: verticalScale(8),
      textShadowColor: 'rgba(0, 122, 255, 0.2)',
      textShadowOffset: { width: 1, height: 1 },
      textShadowRadius: 3,
    },
    catchySubtext: {
      fontSize: moderateScale(13),
      color: '#FFFFFF',
      textAlign: 'center',
      lineHeight: moderateScale(18),
    },
    actionSection: {
      alignItems: 'center',
      marginVertical: verticalScale(20),
    },
    primaryButton: {
      backgroundColor: '#145de4ff',
      paddingVertical: verticalScale(14),
      borderRadius: scale(12),
      width: '90%',
      alignItems: 'center',
      marginBottom: verticalScale(15),
      elevation: 8,
    },
    primaryButtonText: {
      color: '#fff',
      fontSize: moderateScale(16),
      fontWeight: 'bold',
    },
    offerText: {
      fontSize: moderateScale(13),
      color: '#252424ff',
      textAlign: 'center',
    },
    offerHighlight: {
      color: '#051766ff',
      fontWeight: '600',
      textDecorationLine: 'underline',
    },
    footer: {
      alignItems: 'center',
      marginBottom: verticalScale(20),
    },
    loginRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: verticalScale(10),
    },
    loginText: {
      fontSize: moderateScale(12),
      color: '#252424ff',
    },
    loginLink: {
      fontSize: moderateScale(12),
      color: '#051766ff',
      fontWeight: '600',
      textDecorationLine: 'underline',
    },
    adminLink: {
      padding: moderateScale(8),
      marginTop: verticalScale(5),
    },
    adminLinkText: {
      fontSize: moderateScale(12),
      color: '#666',
      textAlign: 'center',
      textDecorationLine: 'underline',
    },
  });

export default WelcomeScreen;