import axios from '@/api/axios';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Image, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CreatePost() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handleCreatePost = async () => {
    if (!title || !description) {
      if (Platform.OS === 'web') window.alert('Please fill in title and description');
      else Alert.alert('Error', 'Please fill in title and description');
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);

    if (image) {
      if (Platform.OS === 'web') {
        const response = await fetch(image);
        const blob = await response.blob();
        const ext = blob.type.split('/')[1] || 'jpg';
        formData.append('image', blob, `upload.${ext}`);
      } else {
        const filename = image.split('/').pop() || 'photo.jpg';
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : `image`;
        formData.append('image', { uri: image, name: filename, type } as any);
      }
    }

    try {
      await axios.post('/post', formData);
      if (Platform.OS === 'web') window.alert('Post created successfully!');
      else Alert.alert('Success', 'Post created successfully!');
      
      router.back(); 
    } catch (error: any) {
      console.log('ERROR DETAILS:', error.response?.data || error.message);
      
      let errorMsg = 'Failed to create post';
      if (error.response?.data?.errors) {
         const errors = error.response.data.errors;
         errorMsg = Object.values(errors).flat().join('\n');
      } else if (error.response?.data?.message) {
         errorMsg = error.response.data.message;
      }

      if (Platform.OS === 'web') window.alert(errorMsg);
      else Alert.alert('Error', errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className='flex-1 bg-black'>
      {/* Header */}
      <View className='flex-row justify-between items-center px-4 py-3 border-b border-gray-800'>
        <TouchableOpacity onPress={() => router.back()}>
          <Feather name="x" size={26} color="white" />
        </TouchableOpacity>
        <Text className='text-white font-bold text-lg'>New Post</Text>
        <View style={{ width: 26 }} /> 
      </View>

      <ScrollView className='flex-1 px-4 py-4'>
        <TextInput
          className='text-white text-xl font-bold mb-4'
          placeholder="Title"
          placeholderTextColor="#666"
          value={title}
          onChangeText={setTitle}
        />
        
        <TextInput
          className='text-white text-base mb-6'
          placeholder="What's on your mind?"
          placeholderTextColor="#666"
          multiline
          numberOfLines={6}
          textAlignVertical="top"
          value={description}
          onChangeText={setDescription}
        />

        {image && (
          <Image 
            source={{ uri: image }} 
            style={{ width: '100%', height: 200, borderRadius: 12, marginBottom: 16 }} 
            resizeMode="cover"
          />
        )}

        <TouchableOpacity 
          className='flex-row items-center gap-2 mb-8'
          onPress={pickImage}
        >
          <Feather name="image" size={24} color="#3b82f6" />
          <Text className='text-blue-500 font-semibold text-base'>Add Photo</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          className={`bg-white rounded-xl py-4 items-center ${loading ? 'opacity-50' : ''}`}
          onPress={handleCreatePost}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="black" />
          ) : (
            <Text className='text-black font-bold text-base'>Post</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}