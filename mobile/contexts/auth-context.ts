import axios from '@/api/axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';
import { Platform } from 'react-native';

type User = {
  id: number;
  name: string;
  email: string;
  avatar: string | null;
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  login: (token: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  uploadAvatar: (imageUri: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    try {
      const response = await axios.get('/user');
      setUser(response.data.user);
    } catch (error: any) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        await AsyncStorage.removeItem('token');
        setUser(null);
      }
      throw error;
    }
  };

  const login = async (token: string) => {
    // 1. Save the token
    await AsyncStorage.setItem('token', token);
    // 2. Fetch the user data using the token
    await refreshUser(); 
  };

  const logout = async () => {
    try {
      await axios.post('/logout');
    } catch (e) {
      // Ignore error if token is already invalid
    }
    await AsyncStorage.removeItem('token');
    setUser(null);
  };

  const uploadAvatar = async (imageUri: string) => {
    const formData = new FormData();
    
    if (Platform.OS === 'web') {
      const response = await fetch(imageUri);
      const blob = await response.blob();
      const ext = blob.type.split('/')[1] || 'jpg';
      formData.append('avatar', blob, `avatar.${ext}`);
    } else {
      const filename = imageUri.split('/').pop() || 'avatar.jpg';
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : `image`;
      
      formData.append('avatar', {
        uri: imageUri,
        name: filename,
        type,
      } as any);
    }

    const response = await axios.post('/user/avatar', formData);
    setUser(response.data.user);
  };

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        if (token) {
          await refreshUser();
        }
      } catch (error) {
        console.log('Authentication check failed:', error);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const contextValue: AuthContextType = {
    user,
    loading,
    login,
    logout,
    refreshUser,
    uploadAvatar,
  };

  return React.createElement(
    AuthContext.Provider,
    { value: contextValue },
    children,
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}