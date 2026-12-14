import axios from '@/api/axios';
import Button from '@/src/components/button';
import Input from '@/src/components/input';
import { useAuth } from '@/contexts/auth-context';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, Text, TouchableOpacity, View } from 'react-native';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      if (Platform.OS === 'web') window.alert('Please fill in all fields');
      else Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/login', { email, password });
      
      // This saves the token AND fetches the user data.
      // The RootLayout will detect the user state change and redirect automatically.
      await login(response.data.token); 
      
    } catch (error: any) {
      console.log('Login Error:', error.response?.data);
      const msg = error.response?.data?.message || 'Something went wrong. Check your connection.';
      if (Platform.OS === 'web') window.alert(msg);
      else Alert.alert('Login Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className='flex-1 bg-white justify-center px-8'>
      <View className='items-center mb-12'>
        <Text className='text-5xl font-bold text-black mb-2'>VIBE</Text>
        <Text className='text-gray-500 text-base'>Log in with your account</Text>
      </View>

      <View className='gap-3'>
        <Input 
          label='Email' 
          placeholder='Enter your email'
          className='bg-gray-100 border-0 rounded-xl px-4 py-3'
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <Input 
          label='Password' 
          secureTextEntry={true} 
          placeholder='Enter your password'
          className='bg-gray-100 border-0 rounded-xl px-4 py-3'
          value={password}
          onChangeText={setPassword}
        />
        
        <View className='mt-4'>
          <Button 
            label={loading ? 'Logging in...' : 'Log In'} 
            onPress={handleLogin}
            disabled={loading}
            className='bg-black rounded-xl py-4'
          />
        </View>
      </View>

      <View className='flex-row justify-center mt-12'>
        <Text className='text-gray-500'>Don't have an account? </Text>
        <TouchableOpacity onPress={() => router.push('/(unauthenticated)/register')}>
          <Text className='font-semibold text-black'>Sign up</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}