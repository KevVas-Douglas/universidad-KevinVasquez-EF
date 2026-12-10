import axios from 'axios';

const API_BASE_URL =
  (typeof process !== 'undefined' && process.env && process.env.VITE_API_URL) ||
  '/api/v1';

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error)
);

export default axiosClient;
