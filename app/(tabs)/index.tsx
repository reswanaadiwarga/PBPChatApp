import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Button,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

interface Message {
  id: string;
  user: string;
  timestamp: number;
  text?: string;
  imageUri?: string;
}

export default function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [currentUser, setCurrentUser] = useState('');
  const router = useRouter();
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    const loadData = async () => {
      const historyRaw = await AsyncStorage.getItem('chatHistory');
      if (historyRaw) {
        setMessages(JSON.parse(historyRaw));
      }
      const user = await AsyncStorage.getItem('currentUser');
      setCurrentUser(user || 'User');
    };
    loadData();
  }, []);

  const saveMessages = async (updatedMessages: Message[]) => {
    try {
      await AsyncStorage.setItem('chatHistory', JSON.stringify(updatedMessages));
    } catch (e) {
      console.error('Failed to save messages.', e);
    }
  };

  const handleSend = async () => {
    if (newMessage.trim().length === 0) return;

    const message: Message = {
      id: Date.now().toString(),
      text: newMessage,
      user: currentUser,
      timestamp: Date.now(),
    };

    const updatedMessages = [...messages, message];
    setMessages(updatedMessages);
    await saveMessages(updatedMessages);
    setNewMessage('');
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('isLoggedIn');
    await AsyncStorage.removeItem('currentUser');
    router.replace('/login');
  };

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Sorry, we need camera roll permissions to make this work!');
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.5,
    });

    if (!result.canceled) {
      const message: Message = {
        id: Date.now().toString(),
        imageUri: result.assets[0].uri,
        user: currentUser,
        timestamp: Date.now(),
      };

      const updatedMessages = [...messages, message];
      setMessages(updatedMessages);
      await saveMessages(updatedMessages);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Chat (Offline)</Text>
        <TouchableOpacity onPress={handleLogout}>
          <Text style={styles.logoutButton}>Logout</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View
            style={[
              styles.messageBubble,
              item.user === currentUser
                ? styles.myMessage
                : styles.otherMessage,
            ]}
          >
            <Text style={styles.messageUser}>{item.user}</Text>
            
            {item.text && (
              <Text style={styles.messageText}>{item.text}</Text>
            )}
            
            {item.imageUri && (
              <Image
                source={{ uri: item.imageUri }}
                style={styles.image}
              />
            )}
          </View>
        )}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
      />

      <View style={styles.inputContainer}>
        <TouchableOpacity onPress={handlePickImage} style={styles.uploadButton}>
          <Text style={{ fontSize: 24 }}>📎</Text>
        </TouchableOpacity>
        
        <TextInput
          style={styles.input}
          placeholder="Type a message..."
          value={newMessage}
          onChangeText={setNewMessage}
        />
        <Button title="Send" onPress={handleSend} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    padding: 15,
    paddingTop: 40,
    backgroundColor: '#f8f8f8',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderColor: '#ddd',
  },
  headerTitle: { fontSize: 20, fontWeight: 'bold' },
  logoutButton: { color: '#007AFF', fontSize: 16 },
  inputContainer: {
    flexDirection: 'row',
    padding: 10,
    borderTopWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#f8f8f8',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    borderColor: 'gray',
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginRight: 10,
    backgroundColor: '#fff',
  },
  uploadButton: {
    paddingHorizontal: 10,
  },
  messageBubble: {
    padding: 10,
    borderRadius: 8,
    marginVertical: 4,
    marginHorizontal: 10,
    maxWidth: '80%',
  },
  myMessage: {
    backgroundColor: '#007AFF',
    alignSelf: 'flex-end',
  },
  otherMessage: {
    backgroundColor: '#E5E5EA',
    alignSelf: 'flex-start',
  },
  messageUser: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#aaa',
    marginBottom: 2,
  },
  messageText: {
    fontSize: 16,
    color: 'black',
  },
  image: {
    width: 200,
    height: 200,
    borderRadius: 8,
    marginTop: 5,
  },
});