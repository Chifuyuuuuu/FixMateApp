// src/screens/repairer/JobRequestDetails.js
import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

const JobRequestDetails = ({ route, navigation }) => {
  const { job, onJobUpdate } = route.params;

  const handleAcceptJob = async () => {
    try {
      const updatedJob = { ...job, status: 'accepted' };
      
      // Update in AsyncStorage
      const jobsData = await AsyncStorage.getItem('jobRequests');
      if (jobsData) {
        const jobs = JSON.parse(jobsData);
        const updatedJobs = jobs.map(j => j.id === job.id ? updatedJob : j);
        await AsyncStorage.setItem('jobRequests', JSON.stringify(updatedJobs));
      }

      // Update repairer stats
      await updateRepairerStats();

      // Call the update callback
      if (onJobUpdate) {
        onJobUpdate(updatedJob);
      }

      Alert.alert('Success', 'Job accepted successfully!');
      navigation.goBack();
    } catch (error) {
      console.error('Error accepting job:', error);
      Alert.alert('Error', 'Failed to accept job');
    }
  };

  const updateRepairerStats = async () => {
    try {
      const repairerProfile = await AsyncStorage.getItem('repairerProfile');
      if (repairerProfile) {
        const profile = JSON.parse(repairerProfile);
        const updatedProfile = {
          ...profile,
          pendingJobs: (profile.pendingJobs || 0) + 1
        };
        await AsyncStorage.setItem('repairerProfile', JSON.stringify(updatedProfile));
      }
    } catch (error) {
      console.error('Error updating repairer stats:', error);
    }
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'high': return '#FF3B30';
      case 'medium': return '#FF9500';
      case 'low': return '#34C759';
      default: return '#666';
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Job Details</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.customerName}>{job.customer}</Text>
        <Text style={styles.service}>{job.service}</Text>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Location:</Text>
          <Text style={styles.detailValue}>{job.location}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Price:</Text>
          <Text style={styles.detailValue}>{job.price}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Urgency:</Text>
          <Text style={[styles.detailValue, { color: getUrgencyColor(job.urgency) }]}>
            {job.urgency}
          </Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Time:</Text>
          <Text style={styles.detailValue}>{job.time}</Text>
        </View>

        {job.description && (
          <View style={styles.descriptionSection}>
            <Text style={styles.detailLabel}>Description:</Text>
            <Text style={styles.description}>{job.description}</Text>
          </View>
        )}

        {job.customerPhone && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Contact:</Text>
            <Text style={styles.detailValue}>{job.customerPhone}</Text>
          </View>
        )}
      </View>

      {job.status === 'pending' && (
        <View style={styles.actionButtons}>
          <TouchableOpacity style={[styles.button, styles.declineButton]}>
            <Text style={styles.declineButtonText}>Decline</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.button, styles.acceptButton]} onPress={handleAcceptJob}>
            <Text style={styles.acceptButtonText}>Accept Job</Text>
          </TouchableOpacity>
        </View>
      )}

      {job.status === 'accepted' && (
        <View style={styles.actionButtons}>
          <TouchableOpacity style={[styles.button, styles.completedButton]} disabled>
            <Text style={styles.completedButtonText}>Job Accepted</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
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
  },
  card: {
    backgroundColor: '#fff',
    margin: width * 0.05,
    padding: width * 0.04,
    borderRadius: width * 0.03,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  customerName: {
    fontSize: width * 0.05,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: height * 0.005,
  },
  service: {
    fontSize: width * 0.04,
    color: '#666',
    marginBottom: height * 0.02,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: height * 0.015,
  },
  detailLabel: {
    fontSize: width * 0.038,
    fontWeight: '600',
    color: '#333',
  },
  detailValue: {
    fontSize: width * 0.038,
    color: '#666',
  },
  descriptionSection: {
    marginTop: height * 0.01,
  },
  description: {
    fontSize: width * 0.035,
    color: '#666',
    marginTop: height * 0.01,
    lineHeight: height * 0.025,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: width * 0.05,
  },
  button: {
    flex: 1,
    padding: height * 0.02,
    borderRadius: width * 0.03,
    alignItems: 'center',
    marginHorizontal: width * 0.02,
  },
  declineButton: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#FF3B30',
  },
  acceptButton: {
    backgroundColor: '#007AFF',
  },
  completedButton: {
    backgroundColor: '#34C759',
  },
  declineButtonText: {
    color: '#FF3B30',
    fontSize: width * 0.04,
    fontWeight: '600',
  },
  acceptButtonText: {
    color: '#fff',
    fontSize: width * 0.04,
    fontWeight: '600',
  },
  completedButtonText: {
    color: '#fff',
    fontSize: width * 0.04,
    fontWeight: '600',
  },
});

export default JobRequestDetails;