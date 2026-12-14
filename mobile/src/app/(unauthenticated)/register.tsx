import axios from '@/api/axios';
import Button from '@/src/components/button';
import Input from '@/src/components/input';
import { useAuth } from '@/contexts/auth-context'; // Import useAuth
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Text, TouchableOpacity, View } from 'react-native';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth(); // Get the login function from context

  const handleRegister = async () => {
    if (!name || !email || !password || !passwordConfirmation) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (password !== passwordConfirmation) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      // Call Laravel API
      const response = await axios.post('/register', {
        name,
        email,
        password,
        password_confirmation: passwordConfirmation,
      });

      // Save token and update context state
      await login(response.data.token);

      // Note: We DO NOT use router.replace here anymore. 
      // The RootLayoutNav inside _layout.tsx detects the user state change and redirects automatically.
      
    } catch (error: any) {
      console.log(error.response?.data);
      // Laravel validation errors are usually in error.response.data.errors
      const errorMessage = error.response?.data?.errors 
        ? Object.values(error.response.data.errors).flat().join('\n')
        : error.response?.data?.message || 'Registration failed';
        
      Alert.alert('Registration Failed', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className='flex-1 bg-white justify-center px-8'>
      {/* Header Section */}
      <View className='items-center mb-8'>
        <Text className='text-4xl font-bold text-black mb-2'>Create Account</Text>
      </View>

      {/* Form Section */}
      <View className='gap-3'>
        <Input 
          label='Name' 
          placeholder='Full name'
          className='bg-gray-100 border-0 rounded-xl px-4 py-3'
          value={name}
          onChangeText={setName}
        />
        <Input 
          label='Email' 
          placeholder='Email address'
          className='bg-gray-100 border-0 rounded-xl px-4 py-3'
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <Input 
          label='Password' 
          secureTextEntry={true} 
          placeholder='Password'
          className='bg-gray-100 border-0 rounded-xl px-4 py-3'
          value={password}
          onChangeText={setPassword}
        />
        <Input 
          label='Confirm Password' 
          secureTextEntry={true} 
          placeholder='Confirm password'
          className='bg-gray-100 border-0 rounded-xl px-4 py-3'
          value={passwordConfirmation}
          onChangeText={setPasswordConfirmation}
        />

        <View className='mt-4'>
          <Button 
            label={loading ? 'Creating Account...' : 'Register'} 
            onPress={handleRegister}
            disabled={loading}
            className='bg-black rounded-xl py-4'
          />
        </View>
      </View>

      {/* Footer / Login Link */}
      <View className='flex-row justify-center mt-8'>
        <Text className='text-gray-500'>Already have an account? </Text>
        <TouchableOpacity onPress={() => router.push('/(unauthenticated)/login')}>
          <Text className='font-semibold text-black'>Log in</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}