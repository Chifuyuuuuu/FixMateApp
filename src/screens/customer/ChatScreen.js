// src/screens/customer/ChatScreen.js
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  StatusBar,
  SafeAreaView
} from 'react-native';

const { width, height } = Dimensions.get('window');

const ChatScreen = ({ route, navigation }) => {
  const { repairPerson } = route.params;
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    {
      id: '1',
      text: 'Good morning, sir. Naa koy ipa-ayo.',
      time: '10:25 am',
      isUser: false,
    },
    {
      id: '2',
      text: 'Gud morning, mam. Unza emu ipa ayo?',
      time: '10:26 am',
      isUser: true,
    },
    {
      id: '3',
      text: 'Motingog ra siya sir, pero dili motuyok',
      time: '10:27 am',
      isUser: false,
    },
    {
      id: '4',
      text: 'Maka anhi kaha ka karon sir?',
      time: '10:28 am',
      isUser: false,
    },
    {
      id: '5',
      text: 'Yes mam',
      time: '10:29 am',
      isUser: true,
    },
    {
      id: '6',
      text: 'OK2 Thank you',
      time: '10:30 am',
      isUser: false,
    },
  ]);

  const flatListRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (flatListRef.current && messages.length > 0) {
      setTimeout(() => {
        flatListRef.current.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  const sendMessage = () => {
    if (message.trim()) {
      const newMessage = {
        id: Date.now().toString(),
        text: message,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isUser: true,
      };
      setMessages([...messages, newMessage]);
      setMessage('');
    }
  };

  const renderMessage = ({ item, index }) => {
    const isFirstInSeries = index === 0 || messages[index - 1].isUser !== item.isUser;
    const isLastInSeries = index === messages.length - 1 || messages[index + 1].isUser !== item.isUser;

    return (
      <View style={[
        styles.messageContainer,
        item.isUser ? styles.userMessage : styles.repairerMessage,
        isFirstInSeries && styles.firstMessage,
        isLastInSeries && styles.lastMessage,
      ]}>
        <View style={[
          styles.messageBubble,
          item.isUser ? styles.userBubble : styles.repairerBubble,
        ]}>
          <Text style={[
            styles.messageText,
            item.isUser ? styles.userMessageText : styles.repairerMessageText
          ]}>
            {item.text}
          </Text>
        </View>
        {(isLastInSeries || index === messages.length - 1) && (
          <Text style={styles.messageTime}>{item.time}</Text>
        )}
      </View>
    );
  };

  const getHeaderHeight = () => {
    const statusBarHeight = StatusBar.currentHeight || 0;
    return statusBarHeight + height * 0.07; // 7% of screen height
  };

  const getInputHeight = () => {
    return height * 0.08; // 8% of screen height
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? getHeaderHeight() : 0}
      >
        {/* Chat Header */}
        <View style={[styles.header, { height: getHeaderHeight() }]}>
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Text style={styles.repairerName} numberOfLines={1}>
              {repairPerson.name}
            </Text>
            <Text style={styles.repairerStatus}>
              {repairPerson.isOnline ? 'Online' : `Last seen ${repairPerson.lastActive}`}
            </Text>
          </View>
          <TouchableOpacity style={styles.menuButton}>
            <Text style={styles.menuButtonText}>⋯</Text>
          </TouchableOpacity>
        </View>

        {/* Messages List */}
        <View style={styles.messagesContainer}>
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={item => item.id}
            renderItem={renderMessage}
            style={styles.messagesList}
            contentContainerStyle={styles.messagesContent}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
            onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
          />
        </View>

        {/* Message Input */}
        <View style={[styles.inputContainer, { height: getInputHeight() }]}>
          <TextInput
            style={styles.textInput}
            placeholder="Type a message..."
            placeholderTextColor="#999"
            value={message}
            onChangeText={setMessage}
            multiline
            maxLength={500}
            textAlignVertical="center"
          />
          <TouchableOpacity 
            style={[
              styles.sendButton,
              !message.trim() && styles.sendButtonDisabled
            ]} 
            onPress={sendMessage}
            disabled={!message.trim()}
          >
            <Text style={styles.sendButtonText}>Send</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: width * 0.04, // 4% of screen width
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 3,
  },
  backButton: {
    padding: width * 0.02,
    marginRight: width * 0.03,
  },
  backButtonText: {
    fontSize: width * 0.07, // 7% of screen width
    color: '#007AFF',
    fontWeight: 'bold',
  },
  headerInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  repairerName: {
    fontSize: width * 0.045, // 4.5% of screen width
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  repairerStatus: {
    fontSize: width * 0.035, // 3.5% of screen width
    color: '#34C759',
  },
  menuButton: {
    padding: width * 0.02,
  },
  menuButtonText: {
    fontSize: width * 0.06, // 6% of screen width
    color: '#333',
    fontWeight: 'bold',
  },
  messagesContainer: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  messagesList: {
    flex: 1,
  },
  messagesContent: {
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.02,
  },
  messageContainer: {
    marginBottom: height * 0.008,
  },
  userMessage: {
    alignItems: 'flex-end',
  },
  repairerMessage: {
    alignItems: 'flex-start',
  },
  firstMessage: {
    marginTop: height * 0.01,
  },
  lastMessage: {
    marginBottom: height * 0.015,
  },
  messageBubble: {
    maxWidth: width * 0.75, // 75% of screen width
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.012,
    borderRadius: width * 0.05,
    marginBottom: height * 0.005,
  },
  userBubble: {
    backgroundColor: '#007AFF',
    borderBottomRightRadius: width * 0.01,
  },
  repairerBubble: {
    backgroundColor: '#fff',
    borderBottomLeftRadius: width * 0.01,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  messageText: {
    fontSize: width * 0.04, // 4% of screen width
    lineHeight: width * 0.05,
  },
  userMessageText: {
    color: '#fff',
  },
  repairerMessageText: {
    color: '#333',
  },
  messageTime: {
    fontSize: width * 0.03, // 3% of screen width
    color: '#999',
    marginTop: height * 0.005,
    marginHorizontal: width * 0.02,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.01,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: width * 0.08,
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.01,
    maxHeight: height * 0.12,
    marginRight: width * 0.02,
    fontSize: width * 0.04,
    backgroundColor: '#f8f8f8',
    textAlignVertical: 'center',
  },
  sendButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: width * 0.05,
    paddingVertical: height * 0.012,
    borderRadius: width * 0.08,
    minWidth: width * 0.15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#ccc',
  },
  sendButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: width * 0.035,
  },
});

// Responsive font scaling function
const scaleFont = (size) => {
  const scale = width / 375; // 375 is standard iPhone width
  const newSize = size * scale;
  return Math.round(newSize);
};

export default ChatScreen;