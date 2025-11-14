import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

export const refreshToken = async (): Promise<string> => {
  try {
    const response = await axios.get<{ accessToken: string }>("http://localhost:5001/api/user/refresh", { withCredentials: true });
    localStorage.setItem("token", response.data.accessToken);
    return response.data.accessToken;
  } catch (error) {
    console.error("Token refresh failed:", error);
    localStorage.clear();
    window.location.href = "/sign-in";
    throw error;
  }
};

// Axios interceptor for token refresh
axios.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    if (error.response?.status === 401 && !config._retry) {
      config._retry = true;
      const newToken = await refreshToken();
      if (config.headers) {
        config.headers.Authorization = `Bearer ${newToken}`;
      }
      return axios(config);
    }
    return Promise.reject(error);
  }
);

export default axios;

