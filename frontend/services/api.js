let isRefreshing = false;
let refreshSubscribers = [];

const subscribeTokenRefresh = (cb) => {
  refreshSubscribers.push(cb);
};

const onRefreshed = (token) => {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
};

const clearAuthAndRedirect = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    if (window.location.pathname !== '/login') {
      window.location.href = '/login';
    }
  }
};

export const api = async (path, options = {}) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  
  const basePath = path.startsWith('/api/v1') ? path : `/api/v1${path}`;
  const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000';
  const url = `${API_BASE}${basePath}`;
  
  const res = await fetch(url, { ...options, headers });
  
  // Handle 401 Unauthorized
  if (res.status === 401 && typeof window !== 'undefined') {
    const isAuthRoute = path.includes('/auth/login') || path.includes('/auth/register') || path.includes('/auth/public-stats');
    
    if (!isAuthRoute) {
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken && !options._retry) {
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            subscribeTokenRefresh((newToken) => {
              if (newToken) {
                options.headers = { ...options.headers, Authorization: `Bearer ${newToken}` };
                options._retry = true;
                resolve(api(path, options));
              } else {
                reject(new Error('Session expired'));
              }
            });
          });
        }

        options._retry = true;
        isRefreshing = true;

        try {
          const refreshRes = await fetch(`${API_BASE}/api/v1/auth/refresh/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refresh: refreshToken }),
          });

          const refreshData = await refreshRes.json().catch(() => ({}));
          const newAccessToken = refreshData?.data?.access || refreshData?.access;

          if (refreshRes.ok && newAccessToken) {
            localStorage.setItem('access_token', newAccessToken);
            if (refreshData?.data?.refresh) {
              localStorage.setItem('refresh_token', refreshData.data.refresh);
            }
            isRefreshing = false;
            onRefreshed(newAccessToken);
            headers['Authorization'] = `Bearer ${newAccessToken}`;
            return api(path, options);
          } else {
            throw new Error('Token refresh failed');
          }
        } catch (err) {
          isRefreshing = false;
          onRefreshed(null);
          clearAuthAndRedirect();
        }
      } else {
        clearAuthAndRedirect();
      }
    }
  }
  
  if (res.status === 204) return null;
  
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || data.detail || 'API request failed');
  return data;
};
