import axios from '@/api/axios';
import { Feather } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, Image, RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/auth-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type Post = {
  id: number;
  title: string;
  description: string;
  image: string | null;
  created_at: string;
  user: {
    name: string;
    avatar: string | null;
  };
};

export default function Home() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useAuth();

  const fetchPosts = async () => {
    try {
      const response = await axios.get('/post');
      setPosts(response.data.posts);
    } catch (error) {
      console.log('Error fetching posts:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchPosts();
  };

  return (
    <SafeAreaView className='flex-1 bg-black'>
      <View className='flex-row justify-between items-center px-4 py-3 border-b border-gray-800'>
        <TouchableOpacity>
          <Feather name="menu" size={28} color="white" />
        </TouchableOpacity>
        <Text className='text-white font-bold text-2xl tracking-tighter'>V</Text>
        <TouchableOpacity>
          <Feather name="search" size={26} color="white" />
        </TouchableOpacity>
      </View>

      <ScrollView 
        className='flex-1' 
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="white" />}
      >
        <TouchableOpacity 
          className='flex-row items-center justify-between px-4 py-4 border-b border-gray-800'
          onPress={() => router.push('/(authenticated)/(tabs)/create-post')}
        >
          <View className='flex-row items-center gap-3'>
            <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#1f2937' }} className="justify-center items-center overflow-hidden border border-gray-700">
              {user?.avatar ? (
                <Image source={{ uri: `http://192.168.8.185:8000/storage/${user.avatar}` }} style={{ width: '100%', height: '100%' }} />
              ) : (
                <Feather name="user" size={20} color="#6b7280" />
              )}
            </View>
            <View>
              <Text className='text-white font-bold text-base'>{user?.name}</Text>
              <Text className='text-gray-500 text-base'>What's new?</Text>
            </View>
          </View>
          <View className='bg-gray-800 px-4 py-1.5 rounded-full'>
             <Text className='text-white font-semibold'>Post</Text>
          </View>
        </TouchableOpacity>

        {loading ? (
          <View className='flex-1 justify-center items-center mt-10'>
            <ActivityIndicator size="large" color="white" />
          </View>
        ) : (
          posts.map((post) => {
            return (
              <View key={post.id} className='px-4 py-4 border-b border-gray-800'>
                <View className='flex-row justify-between items-start mb-2'>
                  <View className='flex-row gap-3 items-center'>
                    <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#1f2937' }} className="justify-center items-center overflow-hidden border border-gray-700">
                      {post.user?.avatar ? (
                        <Image source={{ uri: `http://192.168.8.185:8000/storage/${post.user.avatar}` }} style={{ width: '100%', height: '100%' }} />
                      ) : (
                        <Feather name="user" size={20} color="#6b7280" />
                      )}
                    </View>

                    <View>
                      <View className='flex-row items-center gap-2'>
                        <Text className='text-white font-bold text-base'>
                          {post.user?.name || 'Unknown User'}
                        </Text>
                        <Text className='text-gray-500 text-sm'>
                          {new Date(post.created_at).toLocaleDateString()}
                        </Text>
                      </View>
                    </View>
                  </View>
                  
                  {/* Navigate to Details Screen with ID */}
                  <TouchableOpacity onPress={() => router.push({ 
                    pathname: '/(authenticated)/(tabs)/post-details', 
                    params: { id: post.id } 
                  })}>
                    <Feather name="more-horizontal" size={20} color="white" />
                  </TouchableOpacity>
                </View>

                <Text className='text-white font-bold text-[16px] mb-1 ml-1'>
                  {post.title}
                </Text>
                <Text className='text-gray-300 text-[15px] leading-6 mb-3 ml-1'>
                  {post.description}
                </Text>

                {post.image && (
                  <Image 
                    source={{ uri: `http://192.168.8.185:8000/storage/${post.image}` }} 
                    style={{ 
                      height: 320,         
                      width: SCREEN_WIDTH - 32,
                      borderRadius: 12,
                    }} 
                    resizeMode='cover' 
                  />
                )}

                <View className='flex-row items-center gap-6 mt-3 ml-1'>
                  <TouchableOpacity className='flex-row items-center gap-1.5'>
                    <Feather name="heart" size={22} color="white" />
                    <Text className='text-white text-sm'>0</Text>
                  </TouchableOpacity>
                  <TouchableOpacity className='flex-row items-center gap-1.5'>
                    <Feather name="message-circle" size={22} color="white" />
                  </TouchableOpacity>
                  <TouchableOpacity className='flex-row items-center gap-1.5'>
                    <Feather name="repeat" size={22} color="white" />
                  </TouchableOpacity>
                  <TouchableOpacity className='flex-row items-center gap-1.5'>
                    <Feather name="send" size={22} color="white" />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}