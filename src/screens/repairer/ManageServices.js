// src/screens/repairer/ManageServices.js
import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Switch, Dimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

const ManageServices = ({ route, navigation }) => {
  const { services, onServicesUpdate } = route.params;
  const [qualifiedServices, setQualifiedServices] = useState(services);

  const toggleService = (id) => {
    const updatedServices = qualifiedServices.map(service =>
      service.id === id 
        ? { ...service, status: service.status === 'active' ? 'inactive' : 'active' }
        : service
    );
    setQualifiedServices(updatedServices);
  };

  const saveServices = async () => {
    try {
      await AsyncStorage.setItem('qualifiedServices', JSON.stringify(qualifiedServices));
      onServicesUpdate(qualifiedServices);
      navigation.goBack();
    } catch (error) {
      console.error('Error saving services:', error);
      alert('Failed to save services');
    }
  };

  const renderServiceItem = ({ item }) => (
    <View style={styles.serviceItem}>
      <View style={styles.serviceInfo}>
        <Text style={styles.serviceIcon}>{item.icon}</Text>
        <View>
          <Text style={styles.serviceName}>{item.name}</Text>
          <Text style={styles.jobCount}>{item.jobs} jobs completed</Text>
        </View>
      </View>
      <Switch
        value={item.status === 'active'}
        onValueChange={() => toggleService(item.id)}
        trackColor={{ false: '#767577', true: '#81b0ff' }}
        thumbColor={item.status === 'active' ? '#007AFF' : '#f4f3f4'}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Manage Services</Text>
        <Text style={styles.subtitle}>Toggle services you want to offer</Text>
      </View>

      <FlatList
        data={qualifiedServices}
        keyExtractor={item => item.id}
        renderItem={renderServiceItem}
        style={styles.list}
      />

      <TouchableOpacity style={styles.saveButton} onPress={saveServices}>
        <Text style={styles.saveButtonText}>Save Changes</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    padding: width * 0.05,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: width * 0.05,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: height * 0.005,
  },
  subtitle: {
    fontSize: width * 0.035,
    color: '#666',
  },
  list: {
    flex: 1,
  },
  serviceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: width * 0.04,
    marginHorizontal: width * 0.05,
    marginVertical: height * 0.005,
    borderRadius: width * 0.03,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  serviceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  serviceIcon: {
    fontSize: width * 0.08,
    marginRight: width * 0.04,
  },
  serviceName: {
    fontSize: width * 0.04,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: height * 0.002,
  },
  jobCount: {
    fontSize: width * 0.03,
    color: '#666',
  },
  saveButton: {
    backgroundColor: '#007AFF',
    margin: width * 0.05,
    padding: height * 0.02,
    borderRadius: width * 0.03,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: width * 0.04,
    fontWeight: '600',
  },
});

export default ManageServices;