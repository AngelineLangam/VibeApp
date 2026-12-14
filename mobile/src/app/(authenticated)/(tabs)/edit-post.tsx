import axios from '@/api/axios';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function EditPost() {
  const { id } = useLocalSearchParams();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [existingImage, setExistingImage] = useState<string | null>(null);
  const [newImage, setNewImage] = useState<string | null>(null);
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id || id === 'undefined') {
      setLoading(false);
      return;
    }

    const fetchPost = async () => {
      try {
        const response = await axios.get(`/post/${id}`);
        const post = response.data.post;
        setTitle(post.title);
        setDescription(post.description);
        setExistingImage(post.image);
      } catch (error) {
        console.log('Error fetching post for edit:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [id]);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setNewImage(result.assets[0].uri);
    }
  };

  const handleUpdate = async () => {
    if (!title || !description) {
      if (Platform.OS === 'web') window.alert('Title and description are required');
      else Alert.alert('Error', 'Title and description are required');
      return;
    }

    setSaving(true);
    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('_method', 'PUT'); 

    if (newImage) {
      if (Platform.OS === 'web') {
        const response = await fetch(newImage);
        const blob = await response.blob();
        formData.append('image', blob, 'upload.jpg');
      } else {
        const filename = newImage.split('/').pop() || 'photo.jpg';
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : `image`;
        formData.append('image', { uri: newImage, name: filename, type } as any);
      }
    }

    try {
      await axios.post(`/post/${id}`, formData);
      
      if (Platform.OS === 'web') window.alert('Post updated successfully!');
      else Alert.alert('Success', 'Post updated successfully!');
      
      router.back(); 
    } catch (error: any) {
      console.log('Update Error:', error.response?.data);
      const msg = error.response?.data?.message || 'Failed to update post';
      if (Platform.OS === 'web') window.alert(msg);
      else Alert.alert('Error', msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView className='flex-1 bg-black justify-center items-center'>
        <ActivityIndicator size="large" color="white" />
      </SafeAreaView>
    );
  }

  // Fallback screen if post data is missing
  if (!title && !description && !existingImage && !id) {
    return (
      <SafeAreaView className='flex-1 bg-black justify-center items-center px-4'>
        <Text className='text-white text-lg font-bold'>Invalid Post</Text>
        <TouchableOpacity onPress={() => router.back()} className="mt-4 bg-gray-800 px-6 py-3 rounded-xl">
          <Text className='text-white font-bold'>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className='flex-1 bg-black'>
      <View className='flex-row justify-between items-center px-4 py-3 border-b border-gray-800'>
        <TouchableOpacity onPress={() => router.back()}>
          <Feather name="x" size={26} color="white" />
        </TouchableOpacity>
        <Text className='text-white font-bold text-lg'>Edit Post</Text>
        <View style={{ width: 26 }} />
      </View>

      <ScrollView className='flex-1 px-4 py-4'>
        <TextInput
          className='text-white text-xl font-bold mb-4 bg-gray-900 p-3 rounded-lg'
          placeholder="Title"
          placeholderTextColor="#666"
          value={title}
          onChangeText={setTitle}
        />
        
        <TextInput
          className='text-white text-base mb-6 bg-gray-900 p-3 rounded-lg'
          placeholder="What's on your mind?"
          placeholderTextColor="#666"
          multiline
          numberOfLines={6}
          textAlignVertical="top"
          value={description}
          onChangeText={setDescription}
        />

        {(newImage || existingImage) && (
          <View className="mb-4">
            <Text className='text-gray-400 mb-2'>Current Image</Text>
            <Image 
              source={{ uri: newImage || `http://192.168.8.185:8000/storage/${existingImage}` }} 
              style={{ width: '100%', height: 200, borderRadius: 12 }} 
              resizeMode="cover"
            />
          </View>
        )}

        <TouchableOpacity 
          className='flex-row items-center gap-2 mb-8 bg-gray-900 p-3 rounded-lg'
          onPress={pickImage}
        >
          <Feather name="image" size={24} color="#3b82f6" />
          <Text className='text-blue-500 font-semibold text-base'>Change Photo</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          className={`bg-white rounded-xl py-4 items-center ${saving ? 'opacity-50' : ''}`}
          onPress={handleUpdate}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="black" />
          ) : (
            <Text className='text-black font-bold text-base'>Save Changes</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}