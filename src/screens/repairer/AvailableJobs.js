    // src/screens/repairer/AvailableJobs.js
import React from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';

const AvailableJobs = () => {
  const jobs = [
    {
      id: '1',
      name: 'Sarah Discaya',
      service: 'Fan Repair',
      location: 'Malaybalay City, Bukidnon',
    },
    {
      id: '2',
      name: 'Martin Romualdez',
      service: 'Aircon Repair',
      location: 'Cagayan De Oro City',
    },
  ];

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.searchBar}
        placeholder="Search for available..."
        placeholderTextColor="#999"
      />
      
      <Text style={styles.sectionTitle}>Appliances</Text>
      
      {jobs.map(job => (
        <View key={job.id} style={styles.jobCard}>
          <Text style={styles.clientName}>{job.name}</Text>
          <Text style={styles.serviceType}>{job.service}</Text>
          <Text style={styles.location}>{job.location}</Text>
          <TouchableOpacity style={styles.applyButton}>
            <Text style={styles.applyText}>Apply</Text>
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 15,
  },
  searchBar: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 12,
    marginBottom: 20,
    fontSize: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  jobCard: {
    backgroundColor: '#f8f8f8',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  clientName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  serviceType: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  location: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
    marginBottom: 10,
  },
  applyButton: {
    backgroundColor: '#007AFF',
    padding: 10,
    borderRadius: 5,
    alignItems: 'center',
  },
  applyText: {
    color: '#fff',
    fontWeight: '600',
  },
});

export default AvailableJobs;