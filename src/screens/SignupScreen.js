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
import { saveUserData } from '../utils/userStorage';

const { width } = Dimensions.get('window');
const MAX_CONTENT_WIDTH = 450;

// USE THE SEXACT SAME CustomInput AS YOUR LOGIN SCREEN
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

const SignupScreen = ({ navigation, route }) => {
  const initialUserType = route.params?.userType || 'customer';
  
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    userType: initialUserType,
    expertise: [],
  });

  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  
  const slideAnim = useRef(new Animated.Value(initialUserType === 'repairer' ? 1 : 0)).current;

  const validateForm = () => {
    const newErrors = {};
    const { fullName, email, password, confirmPassword, userType, expertise } = formData;

    if (!fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    } else if (fullName.trim().length < 2) {
      newErrors.fullName = 'Name must be at least 2 characters';
    }

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (userType === 'repairer' && expertise.length === 0) {
      newErrors.expertise = 'Please select at least one area of expertise';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const toggleUserType = () => {
    const newType = formData.userType === 'customer' ? 'repairer' : 'customer';
    
    setFormData(prev => ({ 
      ...prev, 
      userType: newType,
      expertise: newType === 'customer' ? [] : prev.expertise 
    }));
    
    Animated.spring(slideAnim, {
      toValue: newType === 'repairer' ? 1 : 0,
      useNativeDriver: true,
      friction: 8,
      tension: 40
    }).start();

    setErrors({});
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleExpertiseSelect = (item) => {
    setFormData(prev => {
      const selected = prev.expertise.includes(item)
        ? prev.expertise.filter(e => e !== item)
        : [...prev.expertise, item];
      return { ...prev, expertise: selected };
    });
    if (errors.expertise) {
      setErrors(prev => ({ ...prev, expertise: '' }));
    }
  };

  const handleSignup = async () => {
    setErrors({});

    if (!validateForm()) {
      return;
    }

    if (!agreedToTerms) {
      Alert.alert('Terms Required', 'Please agree to the terms and conditions.');
      return;
    }

    setLoading(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));

      const userData = {
        id: `user_${Date.now()}`,
        name: formData.fullName.trim(),
        email: formData.email.toLowerCase().trim(),
        phone: formData.phone || '',
        password: formData.password, // MAKE SURE TO SAVE THE PASSWORD
        userType: formData.userType,
        expertise: formData.userType === 'repairer' ? formData.expertise : [],
        createdAt: new Date().toISOString(),
        isLoggedIn: true,
      };
      
      console.log('Creating user account:', userData);
      
      const saved = await saveUserData(userData);
      
      if (saved) {
        Alert.alert('Success!', 'Account created successfully!', [
          {
            text: 'Get Started',
            onPress: () => {
              const routeName = formData.userType === 'customer' ? 'CustomerApp' : 'RepairerApp';
              navigation.reset({
                index: 0,
                routes: [{ name: routeName }],
              });
            },
          },
        ]);
      } else {
        throw new Error('Failed to save user data');
      }
    } catch (error) {
      console.error('Signup error:', error);
      Alert.alert(
        'Signup Failed', 
        'We could not create your account. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  };

  const expertiseOptions = [
    'Appliances', 'Electronics', 'Structural', 
    'Vehicles'
  ];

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
                onPress={() => navigation.goBack()}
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
              keyboardShouldPersistTaps="handled"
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
                  
                  {/* Form Fields - USING THE SAME WORKING APPROACH AS LOGIN */}
                  <CustomInput 
                    placeholder="Full Name" 
                    value={formData.fullName} 
                    onChangeText={(text) => handleInputChange('fullName', text)}
                  />
                  {errors.fullName && <Text style={styles.errorText}>{errors.fullName}</Text>}
                  
                  <CustomInput 
                    placeholder="Email Address" 
                    value={formData.email} 
                    onChangeText={(text) => handleInputChange('email', text)}
                    keyboard="email-address" 
                  />
                  {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
                  
                  <CustomInput 
                    placeholder="Phone Number (Optional)" 
                    value={formData.phone} 
                    onChangeText={(text) => handleInputChange('phone', text)}
                    keyboard="phone-pad" 
                  />
                  
                  {/* Password Field - SAME AS LOGIN */}
                  <CustomInput 
                    placeholder="Password (min 6 chars)" 
                    value={formData.password} 
                    onChangeText={(text) => handleInputChange('password', text)}
                    secure 
                    showPass={showPassword} 
                    togglePass={() => setShowPassword(!showPassword)} 
                  />
                  {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
                  
                  {/* Confirm Password Field - SAME AS LOGIN */}
                  <CustomInput 
                    placeholder="Confirm Password" 
                    value={formData.confirmPassword} 
                    onChangeText={(text) => handleInputChange('confirmPassword', text)}
                    secure 
                    showPass={showConfirmPassword} 
                    togglePass={() => setShowConfirmPassword(!showConfirmPassword)} 
                  />
                  {errors.confirmPassword && <Text style={styles.errorText}>{errors.confirmPassword}</Text>}

                  {/* Repairer Specific Section */}
                  {formData.userType === 'repairer' && (
                    <View style={styles.repairerSection}>
                      <Text style={styles.sectionTitle}>Select Your Expertise</Text>
                      <View style={styles.expertiseGrid}>
                        {expertiseOptions.map((item) => {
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
                      {errors.expertise && <Text style={styles.errorText}>{errors.expertise}</Text>}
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
  errorText: {
    color: '#ff3b30',
    fontSize: 12,
    marginBottom: 12,
    marginLeft: 4,
  },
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