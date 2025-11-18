// src/screens/customer/MessagesScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Image
} from 'react-native';

const MessagesScreen = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [conversations, setConversations] = useState([
    {
      id: '1',
      repairPerson: {
        name: 'Leo Villanueva',
        rating: '4.9',
        service: 'Washing Machine Repair',
        avatar: '👨‍🔧',
        isOnline: true
      },
      lastMessage: 'Yes mam, I can come today at 2 PM',
      timestamp: '10:36 am',
      unreadCount: 0,
      lastActive: 'Active now'
    },
    {
      id: '2',
      repairPerson: {
        name: 'Ramon Santos',
        rating: '4.5',
        service: 'Aircon Repair',
        avatar: '👷',
        isOnline: false
      },
      lastMessage: '2 new messages about your AC service',
      timestamp: '10:20 am',
      unreadCount: 2,
      lastActive: '2 hours ago'
    },
    {
      id: '3',
      repairPerson: {
        name: 'Jeric Mendoza',
        rating: '4.9',
        service: 'Refrigerator Repair',
        avatar: '🔧',
        isOnline: true
      },
      lastMessage: 'I have the replacement part available',
      timestamp: 'Yesterday',
      unreadCount: 1,
      lastActive: 'Active now'
    },
    {
      id: '4',
      repairPerson: {
        name: 'Mark Dela Cruz',
        rating: '4.8',
        service: 'Plumbing Services',
        avatar: '💧',
        isOnline: false
      },
      lastMessage: 'Fixed the leak under the sink',
      timestamp: 'Sept 16',
      unreadCount: 0,
      lastActive: '1 day ago'
    }
  ]);

  const filteredConversations = conversations.filter(conv =>
    conv.repairPerson.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.repairPerson.service.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleConversationPress = (conversation) => {
    // Navigate to chat screen
    navigation.navigate('Chat', { 
      repairPerson: conversation.repairPerson,
      conversationId: conversation.id 
    });
  };

  const formatLastActive = (conversation) => {
    if (conversation.repairPerson.isOnline) {
      return 'Active now';
    }
    return conversation.lastActive;
  };

  const renderConversationItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.conversationItem}
      onPress={() => handleConversationPress(item)}
    >
      <View style={styles.avatarContainer}>
        <Text style={styles.avatar}>{item.repairPerson.avatar}</Text>
        {item.repairPerson.isOnline && <View style={styles.onlineIndicator} />}
      </View>
      
      <View style={styles.conversationContent}>
        <View style={styles.conversationHeader}>
          <Text style={styles.repairPersonName}>{item.repairPerson.name}</Text>
          <Text style={styles.timestamp}>{item.timestamp}</Text>
        </View>
        
        <View style={styles.conversationDetails}>
          <Text 
            style={[
              styles.lastMessage,
              item.unreadCount > 0 && styles.unreadMessage
            ]}
            numberOfLines={1}
          >
            {item.lastMessage}
          </Text>
          
          <View style={styles.metaInfo}>
            <Text style={styles.serviceType}>{item.repairPerson.service}</Text>
            <View style={styles.ratingContainer}>
              <Text style={styles.rating}>⭐ {item.repairPerson.rating}</Text>
            </View>
          </View>
        </View>
      </View>
      
      {item.unreadCount > 0 && (
        <View style={styles.unreadBadge}>
          <Text style={styles.unreadCount}>{item.unreadCount}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search conversations..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Conversations List */}
      {filteredConversations.length > 0 ? (
        <FlatList
          data={filteredConversations}
          keyExtractor={item => item.id}
          renderItem={renderConversationItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateTitle}>No conversations</Text>
          <Text style={styles.emptyStateSubtitle}>
            {searchQuery ? 'No matches for your search' : 'Your messages will appear here'}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#77A7D6',
  },
  searchContainer: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#77A7D6',
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f8f8f8',
  },
  listContent: {
    padding: 5,
  },
  conversationItem: {
    flexDirection: 'row',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#533201ff',
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 15,
  },
  avatar: {
    fontSize: 24,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#e6f2ff',
    textAlign: 'center',
    lineHeight: 50,
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#34C759',
    borderWidth: 2,
    borderColor: '#fff',
  },
  conversationContent: {
    flex: 1,
  },
  conversationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  repairPersonName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  timestamp: {
    fontSize: 12,
    color: '#999',
  },
  conversationDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lastMessage: {
    flex: 1,
    fontSize: 14,
    color: '#666',
    marginRight: 10,
  },
  unreadMessage: {
    color: '#007AFF',
    fontWeight: '600',
  },
  metaInfo: {
    alignItems: 'flex-end',
  },
  serviceType: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    fontSize: 11,
    color: '#666',
  },
  unreadBadge: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  unreadCount: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 8,
  },
  emptyStateSubtitle: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});

export default MessagesScreen;