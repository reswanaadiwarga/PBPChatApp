import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';

export default function Index() {
  const router = useRouter();

  useEffect(() => {
    async function checkLogin() {
          const isLoggedIn = await AsyncStorage.getItem('isLoggedIn');

          if (isLoggedIn === 'true') {
              router.replace('/(tabs)');
          } else {
              router.replace('/login');
          }
      }

    checkLogin();
  }, [router]);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" />
    </View>
  );
}