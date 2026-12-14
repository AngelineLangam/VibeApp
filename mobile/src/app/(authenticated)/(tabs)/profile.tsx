import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '@/contexts/auth-context';
import { useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, Text, TouchableOpacity, View, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Profile() {
  const { user, uploadAvatar, logout } = useAuth();
  const [uploading, setUploading] = useState(false);

  const pickAvatar = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      setUploading(true);
      try {
        await uploadAvatar(result.assets[0].uri);
        if (Platform.OS === 'web') window.alert('Profile picture updated!');
        else Alert.alert('Success', 'Profile picture updated!');
      } catch (error) {
        console.log(error);
        if (Platform.OS === 'web') window.alert('Failed to upload avatar. Check the console.');
        else Alert.alert('Error', 'Failed to upload avatar');
      } finally {
        setUploading(false);
      }
    }
  };

  // Check if the user has an uploaded avatar
  const hasAvatar = user?.avatar != null;
  const avatarUrl = hasAvatar ? `http://192.168.8.185:8000/storage/${user.avatar}` : null;

  return (
    <SafeAreaView className='flex-1 bg-black'>
      <View className='flex-row justify-between items-center px-4 py-3 border-b border-gray-800'>
        <TouchableOpacity onPress={logout}>
          <Feather name="log-out" size={24} color="white" />
        </TouchableOpacity>
        <Text className='text-white font-bold text-2xl tracking-tighter'>V</Text>
        <TouchableOpacity>
          <Feather name="settings" size={26} color="white" />
        </TouchableOpacity>
      </View>

      <ScrollView className='flex-1' showsVerticalScrollIndicator={false}>
        <View className='px-4 py-6'>
          <View className='flex-row justify-between items-start mb-4'>
            <View className='flex-1 pr-4'>
              <Text className='text-white text-2xl font-bold'>{user?.name}</Text>
              <Text className='text-gray-400 text-base mb-3'>@{user?.email?.split('@')[0]}</Text>
              
              <View className='flex-row items-center mt-3'>
                <Text className='text-gray-500 text-sm'>
                  <Text className='text-white font-bold'>0</Text> followers
                </Text>
                <Text className='text-gray-500 text-sm ml-4'>
                  <Text className='text-white font-bold'>0</Text> following
                </Text>
              </View>
            </View>
            
            {/* Profile Picture (Blank if no avatar) */}
            <TouchableOpacity onPress={pickAvatar} disabled={uploading}>
              {uploading ? (
                <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: '#1f2937' }} className="justify-center items-center">
                  <ActivityIndicator color="white" />
                </View>
              ) : (
                <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: '#1f2937' }} className="justify-center items-center overflow-hidden border border-gray-700">
                  {hasAvatar ? (
                    <Image 
                      source={{ uri: avatarUrl! }} 
                      style={{ width: '100%', height: '100%' }} 
                    />
                  ) : (
                    <Feather name="user" size={40} color="#6b7280" />
                  )}
                </View>
              )}
            </TouchableOpacity>
          </View>

          <TouchableOpacity 
            className='w-full bg-black border border-gray-700 rounded-xl py-3 items-center'
            onPress={pickAvatar}
          >
            <Text className='text-white font-semibold text-base'>Edit Profile Picture</Text>
          </TouchableOpacity>
        </View>

        <View className='h-2 bg-gray-900 w-full' />
        <View className='p-4 items-center justify-center py-10'>
          <Text className='text-gray-500 text-base'>No threads yet.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}