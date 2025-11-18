import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
  Dimensions,
  Animated,
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  Keyboard,
  TouchableWithoutFeedback,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
// Ensure this path is correct in your project
import { saveUserData } from '../utils/userStorage'; 

const { width } = Dimensions.get('window');
const MAX_CONTENT_WIDTH = 450;

const SignupScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    userType: 'customer',
    expertise: [],
  });

  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  
  // Animation ref
  const slideAnim = useRef(new Animated.Value(0)).current;

  const toggleUserType = () => {
    const newType = formData.userType === 'customer' ? 'repairer' : 'customer';
    
    // 1. Update State
    setFormData(prev => ({ ...prev, userType: newType }));
    
    // 2. Trigger Animation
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

  const handleExpertiseSelect = (item) => {
    setFormData(prev => {
      const selected = prev.expertise.includes(item)
        ? prev.expertise.filter(e => e !== item)
        : [...prev.expertise, item];
      return { ...prev, expertise: selected };
    });
  };

  const handleSignup = async () => {
    const { fullName, email, password, confirmPassword, userType, expertise, phone } = formData;

    // Validation
    if (!fullName.trim() || !email.trim() || !password) {
      return Alert.alert('Missing Info', 'Please fill in all required fields.');
    }
    if (password.length < 6) {
      return Alert.alert('Weak Password', 'Password must be at least 6 characters.');
    }
    if (password !== confirmPassword) {
      return Alert.alert('Mismatch', 'Passwords do not match.');
    }
    if (!agreedToTerms) {
      return Alert.alert('Terms Required', 'Please agree to the terms and conditions.');
    }
    if (userType === 'repairer' && expertise.length === 0) {
      return Alert.alert('Expertise Required', 'Please select at least one area of expertise.');
    }

    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      const userData = {
        name: fullName,
        email: email.toLowerCase(),
        phone: phone || '',
        userType: userType,
        expertise: userType === 'repairer' ? expertise : [],
        createdAt: new Date().toISOString(),
      };
      
      console.log('Saving user data:', userData);
      
      // Ensure saveUserData is imported correctly
      const saved = await saveUserData(userData);
      
      if (saved) {
        Alert.alert('Success!', 'Account created successfully!', [
          {
            text: 'Get Started',
            onPress: () => {
              const routeName = userType === 'customer' ? 'CustomerApp' : 'RepairerApp';
              navigation.reset({
                index: 0,
                routes: [{ name: routeName }],
              });
            },
          },
        ]);
      } else {
        throw new Error('Storage failed');
      }
    } catch (error) {
      console.error('Signup error:', error);
      Alert.alert('Signup Failed', 'We could not create your account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // --- Animation Interpolations ---
  const translateX = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -width], // Slide left by full screen width
  });

  const containerOpacity = slideAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 0.8, 1], // Subtle dip in opacity during transition
  });

  // --- Reusable Components ---
  const CustomInput = ({ placeholder, value, field, secure, showPass, togglePass, keyboard = 'default' }) => (
    <View style={styles.inputWrapper}>
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        value={value}
        onChangeText={text => handleInputChange(field, text)}
        keyboardType={keyboard}
        autoCapitalize={field === 'email' ? 'none' : 'sentences'}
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

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.innerContainer}>
            
            {/* Top Navigation Bar */}
            <View style={styles.topBar}>
              <TouchableOpacity 
                style={styles.backButton}
                onPress={() => navigation.navigate('Welcome')}
              >
                <Ionicons name="chevron-back" size={24} color="#051766" />
                <Text style={styles.backText}>Back</Text>
              </TouchableOpacity>

              <View style={styles.topRightLogo}>
                <Image
                  source={require('../../assets/signup.png')}
                  style={styles.logoImage}
                  resizeMode="contain"
                />
              </View>
            </View>

            <ScrollView 
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContent}
            >
              {/* Header */}
              <View style={styles.header}>
                <Text style={styles.title}>
                  {formData.userType === 'customer' ? 'Create Account' : 'Partner Sign Up'}
                </Text>
                <Text style={styles.subtitle}>
                  {formData.userType === 'customer' 
                    ? 'Find the best repairers in your area' 
                    : 'Join our network of skilled professionals'}
                </Text>
              </View>

              {/* Main Card */}
              <View style={styles.cardContainer}>
                <View style={styles.card}>
                  
                  {/* Form Fields */}
                  <CustomInput 
                    placeholder="Full Name" 
                    value={formData.fullName} 
                    field="fullName" 
                  />
                  
                  <CustomInput 
                    placeholder="Email Address" 
                    value={formData.email} 
                    field="email" 
                    keyboard="email-address" 
                  />
                  
                  <CustomInput 
                    placeholder="Phone Number (Optional)" 
                    value={formData.phone} 
                    field="phone" 
                    keyboard="phone-pad" 
                  />
                  
                  <CustomInput 
                    placeholder="Password (min 6 chars)" 
                    value={formData.password} 
                    field="password" 
                    secure 
                    showPass={showPassword} 
                    togglePass={() => setShowPassword(!showPassword)} 
                  />
                  
                  <CustomInput 
                    placeholder="Confirm Password" 
                    value={formData.confirmPassword} 
                    field="confirmPassword" 
                    secure 
                    showPass={showConfirm} 
                    togglePass={() => setShowConfirm(!showConfirm)} 
                  />

                  {/* Repairer Specific Section (Animated Expand) */}
                  {formData.userType === 'repairer' && (
                    <View style={styles.repairerSection}>
                      <Text style={styles.sectionTitle}>Select Your Expertise</Text>
                      <View style={styles.expertiseGrid}>
                        {[
                          'Appliances', 'Electronics', 'Structural', 
                          'Vehicles', 'Plumbing', 'Electrical'
                        ].map((item) => {
                          const isSelected = formData.expertise.includes(item);
                          return (
                            <TouchableOpacity
                              key={item}
                              style={[styles.expertiseBadge, isSelected && styles.expertiseBadgeActive]}
                              onPress={() => handleExpertiseSelect(item)}
                            >
                              {isSelected && <Ionicons name="checkmark" size={16} color="#fff" style={{marginRight:4}} />}
                              <Text style={[styles.expertiseText, isSelected && styles.expertiseTextActive]}>
                                {item}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    </View>
                  )}

                  {/* Terms & Conditions */}
                  <TouchableOpacity 
                    style={styles.termsContainer}
                    onPress={() => setAgreedToTerms(!agreedToTerms)}
                  >
                    <Ionicons
                      name={agreedToTerms ? 'checkbox' : 'square-outline'}
                      size={24}
                      color={agreedToTerms ? '#3477ce' : '#999'}
                    />
                    <Text style={styles.termsText}>
                      I agree to the <Text style={styles.link}>Terms</Text> and <Text style={styles.link}>Privacy Policy</Text>
                    </Text>
                  </TouchableOpacity>

                  {/* Action Buttons */}
                  <TouchableOpacity
                    style={[styles.signupButton, loading && styles.signupButtonDisabled]}
                    onPress={handleSignup}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text style={styles.signupBtnText}>
                        {formData.userType === 'customer' ? 'Sign Up as Customer' : 'Apply as Repairer'}
                      </Text>
                    )}
                  </TouchableOpacity>

                  {/* User Type Toggle */}
                  <View style={styles.switchContainer}>
                    <Text style={styles.switchLabel}>
                      {formData.userType === 'customer' ? 'Are you a Repair Expert?' : 'Looking for services?'}
                    </Text>
                    <TouchableOpacity onPress={toggleUserType}>
                      <Text style={styles.switchLink}>
                        {formData.userType === 'customer' ? 'Register as Repairer' : 'Register as Customer'}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {/* Login Link */}
                  <View style={styles.loginRow}>
                    <Text style={styles.loginText}>Already have an account? </Text>
                    <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                      <Text style={styles.loginLink}>Log In</Text>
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
  
  // --- Top Navigation ---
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
  topRightLogo: {
    backgroundColor: '#77A7D6',
    borderRadius: 12,
    padding: 4,
    shadowColor: '#77A7D6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  logoImage: {
    width: 50,
    height: 50,
  },

  // --- Header Section ---
  header: {
    alignItems: 'center',
    marginVertical: 20,
    paddingHorizontal: 20,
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
    marginTop: 8,
    textAlign: 'center',
  },

  // --- Card & Form ---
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
    shadowColor: '#FFBD59',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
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

  // --- Repairer Specific ---
  repairerSection: {
    marginTop: 10,
    marginBottom: 20,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
  },
  expertiseGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 15,
  },
  expertiseBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F4F8',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E1E8ED',
  },
  expertiseBadgeActive: {
    backgroundColor: '#3477ce',
    borderColor: '#3477ce',
  },
  expertiseText: {
    fontSize: 14,
    color: '#555',
    fontWeight: '500',
  },
  expertiseTextActive: {
    color: '#fff',
  },

  // --- Terms ---
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 24,
    marginTop: 8,
  },
  termsText: {
    flex: 1,
    fontSize: 14,
    color: '#666',
    marginLeft: 10,
    lineHeight: 20,
  },
  link: {
    color: '#3477ce',
    fontWeight: '600',
  },

  // --- Buttons ---
  signupButton: {
    backgroundColor: '#3477ce',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#3477ce',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  signupButtonDisabled: {
    backgroundColor: '#A0BCE5',
    shadowOpacity: 0,
  },
  signupBtnText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },

  // --- Toggles & Links ---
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
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  loginText: {
    color: '#666',
    fontSize: 14,
  },
  loginLink: {
    color: '#3477ce',
    fontSize: 14,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
});

export default SignupScreen;