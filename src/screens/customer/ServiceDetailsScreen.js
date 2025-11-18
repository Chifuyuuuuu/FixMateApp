// src/screens/customer/ServiceDetailsScreen.js
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';

const ServiceDetailsScreen = ({ route, navigation }) => {
  const { service, category } = route.params;

  const serviceDetails = {
    'Washing Machine Repair': {
      description: 'Professional washing machine repair services',
      commonIssues: ['Not spinning', 'Water leakage', 'Not draining', 'No power'],
      averagePrice: 'P300 - P800',
      duration: '1-2 hours'
    },
    'Refrigerator Repair': {
      description: 'Expert refrigerator cooling system repair',
      commonIssues: ['Not cooling', 'Strange noises', 'Water leakage', 'Ice maker issues'],
      averagePrice: 'P400 - P1000',
      duration: '1-3 hours'
    },
    // Add more service details as needed
  };

  const details = serviceDetails[service] || {
    description: 'Professional repair service',
    commonIssues: ['Various technical issues'],
    averagePrice: 'Contact for pricing',
    duration: 'Varies'
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.serviceName}>{service}</Text>
        <Text style={styles.category}>{category}</Text>
      </View>

      <View style={styles.detailsSection}>
        <Text style={styles.sectionTitle}>Service Details</Text>
        <Text style={styles.description}>{details.description}</Text>
      </View>

      <View style={styles.detailsSection}>
        <Text style={styles.sectionTitle}>Common Issues</Text>
        {details.commonIssues.map((issue, index) => (
          <Text key={index} style={styles.issue}>• {issue}</Text>
        ))}
      </View>

      <View style={styles.detailsSection}>
        <Text style={styles.sectionTitle}>Service Information</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Average Price:</Text>
          <Text style={styles.infoValue}>{details.averagePrice}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Duration:</Text>
          <Text style={styles.infoValue}>{details.duration}</Text>
        </View>
      </View>

      <TouchableOpacity 
        style={styles.bookButton}
        onPress={() => navigation.navigate('Book Service', { service, category })}
      >
        <Text style={styles.bookButtonText}>Book This Service</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  serviceName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  category: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  detailsSection: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 22,
  },
  issue: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
    lineHeight: 20,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  infoLabel: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  bookButton: {
    backgroundColor: '#007AFF',
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 40,
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default ServiceDetailsScreen;