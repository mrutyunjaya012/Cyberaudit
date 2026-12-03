import axios from 'axios';

let accessToken = null;
let refreshRequest = null;

export const setAccessToken = (token) => {
  accessToken = token;
};

export const refreshAccessToken = () => {
  if (!refreshRequest) {
    refreshRequest = axios.post('/api/auth/refresh')
      .then(({ data }) => {
        accessToken = data.accessToken;
        return data;
      })
      .finally(() => {
        refreshRequest = null;
      });
  }
  return refreshRequest;
};

export const installAuthInterceptors = (onUnauthorized) => {
  const requestId = axios.interceptors.request.use((config) => {
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  });

  const responseId = axios.interceptors.response.use(
    (response) => response,
    async (error) => {
      const request = error.config;
      const isAuthRequest = request?.url?.startsWith('/api/auth/');
      if (error.response?.status !== 401 || !request || request._authRetry || isAuthRequest) {
        return Promise.reject(error);
      }

      request._authRetry = true;
      try {
        await refreshAccessToken();
        return axios(request);
      } catch (refreshError) {
        accessToken = null;
        onUnauthorized();
        return Promise.reject(refreshError);
      }
    }
  );

  return () => {
    axios.interceptors.request.eject(requestId);
    axios.interceptors.response.eject(responseId);
  };
};
