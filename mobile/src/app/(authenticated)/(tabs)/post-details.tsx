import axios from '@/api/axios';
import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Platform, ScrollView, Text, TouchableOpacity, View, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/contexts/auth-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function PostDetails() {
  const { id } = useLocalSearchParams();
  const { user: currentUser } = useAuth();
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    // 1. Safety Check: If ID is missing, stop loading
    if (!id || id === 'undefined') {
      setLoading(false);
      return;
    }

    const fetchPost = async () => {
      try {
        const response = await axios.get(`/post/${id}`);
        setPost(response.data.post);
      } catch (error) {
        console.log('Error fetching post details:', error);
        if (Platform.OS === 'web') window.alert('Failed to load post details.');
        else Alert.alert('Error', 'Failed to load post details.');
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [id]);

  const handleDelete = () => {
    const executeDelete = async () => {
      setDeleting(true);
      try {
        await axios.delete(`/post/${id}`);
        if (Platform.OS === 'web') window.alert('Post deleted successfully');
        else Alert.alert('Success', 'Post deleted successfully');
        
        router.replace('/(authenticated)/(tabs)/home');
      } catch (error: any) {
        console.log('Error deleting post:', error);
        const msg = error.response?.data?.message || 'Failed to delete post';
        if (Platform.OS === 'web') window.alert(msg);
        else Alert.alert('Error', msg);
      } finally {
        setDeleting(false);
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to delete this post?')) {
        executeDelete();
      }
    } else {
      Alert.alert(
        'Delete Post',
        'Are you sure you want to delete this post?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Delete', style: 'destructive', onPress: executeDelete },
        ]
      );
    }
  };

  if (loading) {
    return (
      <SafeAreaView className='flex-1 bg-black justify-center items-center'>
        <ActivityIndicator size="large" color="white" />
      </SafeAreaView>
    );
  }

  // 2. Safety Check: If post is null, show a fallback screen instead of white
  if (!post) {
    return (
      <SafeAreaView className='flex-1 bg-black justify-center items-center px-4'>
        <Feather name="alert-circle" size={50} color="#6b7280" />
        <Text className='text-white text-lg font-bold mt-4'>Post not found</Text>
        <Text className='text-gray-500 text-center mt-2'>The post you are looking for does not exist or was deleted.</Text>
        <TouchableOpacity onPress={() => router.replace('/(authenticated)/(tabs)/home')} className="mt-6 bg-gray-800 px-6 py-3 rounded-xl">
          <Text className='text-white font-bold'>Go Back Home</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const isOwner = currentUser?.id === post.user_id;

  return (
    <SafeAreaView className='flex-1 bg-black'>
      <View className='flex-row justify-between items-center px-4 py-3 border-b border-gray-800'>
        <TouchableOpacity onPress={() => router.back()}>
          <Feather name="arrow-left" size={26} color="white" />
        </TouchableOpacity>
        <Text className='text-white font-bold text-lg'>Post Details</Text>
        
        {isOwner ? (
          <TouchableOpacity onPress={() => router.push({ pathname: '/(authenticated)/(tabs)/edit-post', params: { id: post.id } })}>
            <Feather name="edit" size={24} color="white" />
          </TouchableOpacity>
        ) : (
          <View style={{ width: 24 }} />
        )}
      </View>

      <ScrollView className='flex-1 px-4 py-4'>
        <Text className='text-white text-2xl font-bold mb-2'>{post.title}</Text>
        <Text className='text-gray-400 text-sm mb-4'>By {post.user?.name}</Text>
        
        <Text className='text-gray-200 text-base leading-6 mb-6'>{post.description}</Text>

        {post.image && (
          <Image 
            source={{ uri: `http://192.168.8.185:8000/storage/${post.image}` }} 
            style={{ width: SCREEN_WIDTH - 32, height: 300, borderRadius: 12, marginBottom: 20 }} 
            resizeMode="cover"
          />
        )}

        {isOwner && (
          <TouchableOpacity 
            className={`flex-row items-center justify-center gap-2 bg-red-600/20 border border-red-600 rounded-xl py-3 mt-4 ${deleting ? 'opacity-50' : ''}`}
            onPress={handleDelete}
            disabled={deleting}
          >
            {deleting ? (
              <ActivityIndicator color="#ef4444" />
            ) : (
              <>
                <Feather name="trash-2" size={20} color="#ef4444" />
                <Text className='text-red-500 font-bold text-base'>Delete Post</Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}