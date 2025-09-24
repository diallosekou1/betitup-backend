import Constants from 'expo-constants';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || Constants.expoConfig?.extra?.backendUrl || 'http://localhost:8001';

interface ApiResponse<T> {
  data?: T;
  error?: string;
}

class ApiService {
  private baseURL: string;

  constructor() {
    this.baseURL = `${BACKEND_URL}/api`;
  }

  private async fetchWithErrorHandling<T>(
    url: string,
    options: RequestInit = {}
  ): Promise<T> {
    try {
      const response = await fetch(`${this.baseURL}${url}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  async fetchAssets(assetType: string) {
    return this.fetchWithErrorHandling<{ assets: any[] }>(`/assets/${assetType}`);
  }

  async fetchAssetScore(symbol: string, assetType: string) {
    return this.fetchWithErrorHandling<any>(`/assets/${symbol}/score?asset_type=${assetType}`);
  }

  async fetchChartData(symbol: string, timeframe: string = '1d') {
    return this.fetchWithErrorHandling<any>(`/assets/${symbol}/chart?timeframe=${timeframe}`);
  }

  async fetchWatchlist() {
    return this.fetchWithErrorHandling<{ watchlist: any[] }>('/watchlist');
  }

  async addToWatchlist(item: { symbol: string; asset_type: string }) {
    return this.fetchWithErrorHandling<any>('/watchlist', {
      method: 'POST',
      body: JSON.stringify(item),
    });
  }

  async removeFromWatchlist(symbol: string) {
    return this.fetchWithErrorHandling<any>(`/watchlist/${symbol}`, {
      method: 'DELETE',
    });
  }

  async fetchNews(symbol: string, limit: number = 10) {
    return this.fetchWithErrorHandling<{ news: any[] }>(`/news/${symbol}?limit=${limit}`);
  }
}

const apiService = new ApiService();

// Export individual functions for easier use
export const fetchAssets = (assetType: string) => apiService.fetchAssets(assetType);
export const fetchAssetScore = (symbol: string, assetType: string) => apiService.fetchAssetScore(symbol, assetType);
export const fetchChartData = (symbol: string, timeframe?: string) => apiService.fetchChartData(symbol, timeframe);
export const fetchWatchlist = () => apiService.fetchWatchlist();
export const addToWatchlist = (item: { symbol: string; asset_type: string }) => apiService.addToWatchlist(item);
export const removeFromWatchlist = (symbol: string) => apiService.removeFromWatchlist(symbol);
export const fetchNews = (symbol: string, limit?: number) => apiService.fetchNews(symbol, limit);

export default apiService;