import axiosClient from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const axios = axiosClient.create({
    baseURL: `http://192.168.8.185:8000/api`, 
    headers: {
        Accept: 'application/json',
    },
});

axios.interceptors.request.use(
    async (config) => {
        const token = await AsyncStorage.getItem('token');

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default axios;