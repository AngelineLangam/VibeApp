// src/services/api.ts
import axios from 'axios';

// We use a free fake API for testing
const API_URL = 'https://jsonplaceholder.typicode.com';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// --- POSTS CRUD ---

// READ: Get all posts
export const getPosts = async () => {
  const response = await api.get('/posts?_limit=5'); // Limit to 5 for testing
  return response.data;
};

// CREATE: Add a new post
export const createPost = async (title: string, body: string) => {
  const response = await api.post('/posts', { title, body, userId: 1 });
  return response.data;
};

// UPDATE: Edit a post
export const updatePost = async (id: number, title: string, body: string) => {
  const response = await api.put(`/posts/${id}`, { id, title, body, userId: 1 });
  return response.data;
};

// DELETE: Remove a post
export const deletePost = async (id: number) => {
  await api.delete(`/posts/${id}`);
};