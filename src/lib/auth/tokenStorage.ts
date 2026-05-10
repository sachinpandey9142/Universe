import AsyncStorage from '@react-native-async-storage/async-storage';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

const ACCESS_TOKEN_KEY = 'CAMPUSHUB_ACCESS_TOKEN';
const REFRESH_TOKEN_KEY = 'CAMPUSHUB_REFRESH_TOKEN';
const EXPIRES_IN_KEY = 'CAMPUSHUB_TOKEN_EXPIRES_IN';

export const tokenStorage = {
  /**
   * Save tokens to persistent storage
   */
  async saveTokens(tokens: TokenPair): Promise<void> {
    try {
      await AsyncStorage.multiSet([
        [ACCESS_TOKEN_KEY, tokens.accessToken],
        [REFRESH_TOKEN_KEY, tokens.refreshToken],
        [EXPIRES_IN_KEY, String(tokens.expiresIn)],
      ]);
    } catch (error) {
      console.error('Failed to save tokens:', error);
      throw error;
    }
  },

  /**
   * Retrieve tokens from persistent storage
   */
  async getTokens(): Promise<TokenPair | null> {
    try {
      const values = await AsyncStorage.multiGet([
        ACCESS_TOKEN_KEY,
        REFRESH_TOKEN_KEY,
        EXPIRES_IN_KEY,
      ]);

      const [accessToken, refreshToken, expiresIn] = values.map(([, value]) => value);

      if (!accessToken || !refreshToken || !expiresIn) {
        return null;
      }

      return {
        accessToken,
        refreshToken,
        expiresIn: parseInt(expiresIn, 10),
      };
    } catch (error) {
      console.error('Failed to get tokens:', error);
      return null;
    }
  },

  /**
   * Get access token only
   */
  async getAccessToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(ACCESS_TOKEN_KEY);
    } catch (error) {
      console.error('Failed to get access token:', error);
      return null;
    }
  },

  /**
   * Get refresh token only
   */
  async getRefreshToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(REFRESH_TOKEN_KEY);
    } catch (error) {
      console.error('Failed to get refresh token:', error);
      return null;
    }
  },

  /**
   * Clear all tokens
   */
  async clearTokens(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        ACCESS_TOKEN_KEY,
        REFRESH_TOKEN_KEY,
        EXPIRES_IN_KEY,
      ]);
    } catch (error) {
      console.error('Failed to clear tokens:', error);
      throw error;
    }
  },

  /**
   * Check if tokens exist
   */
  async hasTokens(): Promise<boolean> {
    try {
      const tokens = await this.getTokens();
      return tokens !== null;
    } catch {
      return false;
    }
  },
};
