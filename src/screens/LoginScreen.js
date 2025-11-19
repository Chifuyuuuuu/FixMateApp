import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Dimensions,
  Animated,
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  Keyboard,
  TouchableWithoutFeedback,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getUserData, saveUserData, getUserDataByType, loginUserSession } from '../utils/userStorage';

const { width } = Dimensions.get('window');
const MAX_CONTENT_WIDTH = 450;

// CustomInput defined OUTSIDE
const CustomInput = ({ 
  placeholder, 
  value, 
  onChangeText, 
  secure, 
  showPass, 
  togglePass, 
  keyboard = 'default' 
}) => (
  <View style={styles.inputWrapper}>
    <TextInput
      style={styles.input}
      placeholder={placeholder}
      value={value}
      onChangeText={onChangeText}
      keyboardType={keyboard}
      autoCapitalize={keyboard === 'email-address' ? 'none' : 'sentences'}
      secureTextEntry={secure && !showPass}
      placeholderTextColor="#999"
    />
    {secure && (
      <TouchableOpacity style={styles.inputIcon} onPress={togglePass}>
        <Ionicons name={showPass ? 'eye' : 'eye-off'} size={22} color="#666" />
      </TouchableOpacity>
    )}
  </View>
);

const LoginScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    userType: 'customer',
  });

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const slideAnim = useRef(new Animated.Value(0)).current;

  // Auto-detect user type when email is entered
  useEffect(() => {
    const autoDetectUserType = async () => {
      if (formData.email) {
        const storedUser = await getUserData();
        if (storedUser && storedUser.email === formData.email.toLowerCase()) {
          // Auto-switch to the correct user type
          if (storedUser.userType !== formData.userType) {
            setFormData(prev => ({ ...prev, userType: storedUser.userType }));
            Animated.spring(slideAnim, {
              toValue: storedUser.userType === 'repairer' ? 1 : 0,
              useNativeDriver: true,
              friction: 8,
              tension: 40
            }).start();
            
            console.log('🔄 Auto-detected user type:', storedUser.userType);
          }
        }
      }
    };

    const timeoutId = setTimeout(autoDetectUserType, 500);
    return () => clearTimeout(timeoutId);
  }, [formData.email]);

  const toggleUserType = () => {
    const newType = formData.userType === 'customer' ? 'repairer' : 'customer';
    setFormData(prev => ({ ...prev, userType: newType }));
    Animated.spring(slideAnim, {
      toValue: newType === 'repairer' ? 1 : 0,
      useNativeDriver: true,
      friction: 8,
      tension: 40
    }).start();
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // In your login screen, update the handleLogin function:
const handleLogin = async () => {
  const { email, password, userType } = formData; 

  if (!email || !password) {
    Alert.alert('Missing Info', 'Please enter your email and password.');
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    Alert.alert('Invalid Email', 'Please enter a valid email address.');
    return;
  }

  setLoading(true);

  try {
    console.log('🔐 Login attempt for:', email, 'as:', userType);
    
    // Get user data from the CORRECT storage based on userType
    const storedUser = await getUserDataByType(userType);
    console.log('📦 Stored user data for', userType + ':', storedUser);

    // Check if we have user data for this type
    if (!storedUser) {
      Alert.alert(
        'No Account Found', 
        `No ${userType} account found with this email. Please sign up as a ${userType} first.`,
        [{ text: 'Sign Up', onPress: () => navigation.navigate('Signup', { userType })}]
      );
      setLoading(false);
      return;
    }

    console.log('🔍 Comparing:', {
      inputEmail: email.toLowerCase(),
      storedEmail: storedUser.email,
      inputUserType: userType,
      storedUserType: storedUser.userType
    });

    // Check credentials AND user type
    if (storedUser.email === email.toLowerCase() && 
        storedUser.userType === userType) {
      
      console.log('✅ Credentials and user type matched');
      
      // Use loginUserSession to handle the login process
      const loginSuccess = await loginUserSession(email, userType);
      
      if (loginSuccess) {
        console.log('✅ Login session created successfully');
        
        // Get the freshly updated user data
        const updatedUser = await getUserDataByType(userType);
        
        // Navigate to appropriate app
        const routeName = userType === 'customer' ? 'CustomerApp' : 'RepairerApp';
        console.log('🚀 Navigating to:', routeName);
        
        navigation.reset({
          index: 0,
          routes: [{ 
            name: routeName,
            params: { userData: updatedUser } 
          }],
        });
      } else {
        throw new Error('Failed to create login session');
      }

    } else {
      console.log('❌ Login failed');
      
      if (storedUser.email !== email.toLowerCase()) {
        Alert.alert('Email Not Found', 'No account found with this email address.');
      } else if (storedUser.userType !== userType) {
        Alert.alert('Wrong Account Type', 
          `This email is registered as a ${storedUser.userType}. Please switch to "${storedUser.userType}" login.`,
          [{ text: 'Switch', onPress: toggleUserType }]
        );
      } else {
        Alert.alert('Login Failed', 'Invalid email or password.');
      }
    }
  } catch (error) {
    console.error('💥 Login error:', error);
    Alert.alert('Error', 'Something went wrong. Please try again.');
  } finally {
    setLoading(false);
  }
};

  const translateX = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -width],
  });

  const opacityCustomer = slideAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 0, 0],
  });

  const opacityRepairer = slideAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0, 1],
  });

  // Test/Debug function - remove in production
  const debugLogin = async () => {
    const storedUser = await getUserData();
    console.log('🔍 DEBUG - Current stored user:', storedUser);
    Alert.alert(
      'Debug Info', 
      `Stored User: ${storedUser ? JSON.stringify(storedUser) : 'None'}`,
      [{ text: 'OK' }]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.innerContainer}>
            <View style={styles.topBar}>
              <TouchableOpacity 
                style={styles.backButton}
                onPress={() => navigation.navigate('Welcome')}
              >
                <Ionicons name="chevron-back" size={24} color="#051766" />
                <Text style={styles.backText}>Back</Text>
              </TouchableOpacity>
          {/*               
              Debug button - remove in production
              <TouchableOpacity onPress={debugLogin} style={styles.debugButton}>
                <Ionicons name="bug" size={20} color="#051766" />
              </TouchableOpacity> */}
              
              <View style={styles.topRightLogo}>
                <Image
                  source={require('../../assets/signup.png')}
                  style={styles.logoIcon}
                  resizeMode="contain"
                />
              </View>
            </View>

            <ScrollView 
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContent}
            >
              <View style={styles.header}>
                <View style={styles.mainLogoContainer}>
                  <Image
                    source={require('../../assets/logo.jpg')} 
                    style={styles.mainLogo}
                    resizeMode="contain"
                  />
                </View>
                <Text style={styles.title}>Welcome Back</Text>
                <Text style={styles.subtitle}>
                  {formData.userType === 'customer' ? 'Log in to find a pro' : 'Log in to your dashboard'}
                </Text>
                
                {/* Current user type indicator */}
                <View style={styles.userTypeIndicator}>
                  <Text style={styles.userTypeText}>
                    Logging in as: <Text style={styles.userTypeHighlight}>{formData.userType}</Text>
                  </Text>
                </View>
              </View>

              <View style={styles.cardContainer}>
                <View style={styles.card}>
                  <View style={styles.formTitleRow}>
                    <Text style={styles.formTitle}>
                      {formData.userType === 'customer' ? 'Customer Login' : 'Partner Login'}
                    </Text>
                  </View>

                  <View style={{ overflow: 'hidden' }}>
                    <Animated.View
                      style={[
                        styles.slidingContainer,
                        { transform: [{ translateX }] },
                      ]}
                    >
                      {/* Both forms use the same state - no need for separate forms */}
                      <Animated.View style={[styles.formSlide, { opacity: opacityCustomer }]}>
                          <CustomInput 
                            placeholder="Email Address" 
                            value={formData.email} 
                            onChangeText={(text) => handleInputChange('email', text)}
                            keyboard="email-address" 
                          />
                          <CustomInput 
                            placeholder="Password" 
                            value={formData.password} 
                            onChangeText={(text) => handleInputChange('password', text)}
                            secure 
                            showPass={showPassword} 
                            togglePass={() => setShowPassword(!showPassword)} 
                          />
                      </Animated.View>

                      <Animated.View style={[styles.formSlide, { opacity: opacityRepairer }]}>
                          <CustomInput 
                            placeholder="Email Address" 
                            value={formData.email} 
                            onChangeText={(text) => handleInputChange('email', text)}
                            keyboard="email-address" 
                          />
                          <CustomInput 
                            placeholder="Password" 
                            value={formData.password} 
                            onChangeText={(text) => handleInputChange('password', text)}
                            secure 
                            showPass={showPassword} 
                            togglePass={() => setShowPassword(!showPassword)} 
                          />
                      </Animated.View>
                    </Animated.View>
                  </View>

                  <TouchableOpacity
                    style={[styles.loginButton, loading && styles.loginButtonDisabled]}
                    onPress={handleLogin}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text style={styles.loginBtnText}>
                        Log In as {formData.userType === 'customer' ? 'Customer' : 'Repairer'}
                      </Text>
                    )}
                  </TouchableOpacity>

                  <View style={styles.switchContainer}>
                    <Text style={styles.switchLabel}>
                      {formData.userType === 'customer' ? 'Are you a Repair Expert?' : 'Are you a Customer?'}
                    </Text>
                    <TouchableOpacity onPress={toggleUserType}>
                      <Text style={styles.switchLink}>
                        {formData.userType === 'customer' ? 'Login as Repairer' : 'Login as Customer'}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.footerRow}>
                    <Text style={styles.footerText}>Don't have an account? </Text>
                    <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
                      <Text style={styles.link}>Sign Up</Text>
                    </TouchableOpacity>
                  </View>

                </View>
              </View>
            </ScrollView>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#77A7D6',
    paddingTop: Platform.OS === 'android' ? 35 : 0,
  },
  container: {
    flex: 1,
  },
  innerContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
    alignItems: 'center',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 20,
    marginBottom: 10,
    zIndex: 10,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  backText: {
    marginLeft: 4,
    color: '#051766',
    fontWeight: '600',
    fontSize: 16,
  },
  debugButton: {
    padding: 8,
  },
  topRightLogo: {
    backgroundColor: '#77A7D6',
    borderRadius: 12,
    padding: 6,
    shadowColor: '#77A7D6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  logoIcon: {
    width: 40,
    height: 40,
  },
  header: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  mainLogoContainer: {
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  mainLogo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#fff',
    borderWidth: 3,
    borderColor: '#69acf3',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.1)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  subtitle: {
    fontSize: 16,
    color: '#e6f0fa',
    marginTop: 6,
    textAlign: 'center',
  },
  userTypeIndicator: {
    marginTop: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  userTypeText: {
    fontSize: 12,
    color: '#fff',
  },
  userTypeHighlight: {
    fontWeight: 'bold',
    color: '#051766',
  },
  cardContainer: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  card: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    backgroundColor: '#FFBD59',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  formTitleRow: {
    marginBottom: 20,
    alignItems: 'center',
  },
  formTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#3477ce',
  },
  slidingContainer: {
    flexDirection: 'row',
    width: width * 2, 
  },
  formSlide: {
    width: width - 88, 
    marginRight: 88, 
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F7FA',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E1E8ED',
    marginBottom: 16,
  },
  input: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#333',
  },
  inputIcon: {
    padding: 14,
  },
  loginButton: {
    backgroundColor: '#3477ce',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#3477ce',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  loginButtonDisabled: {
    backgroundColor: '#A0BCE5',
    shadowOpacity: 0,
  },
  loginBtnText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  switchContainer: {
    marginTop: 24,
    alignItems: 'center',
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  switchLabel: {
    color: '#666',
    fontSize: 14,
    marginBottom: 6,
  },
  switchLink: {
    color: '#051766',
    fontSize: 16,
    fontWeight: '700',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  footerText: {
    color: '#666',
    fontSize: 14,
  },
  link: {
    color: '#3477ce',
    fontSize: 14,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
});

export default LoginScreen;