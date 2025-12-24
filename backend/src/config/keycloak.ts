import axios from 'axios';

export const keycloakConfig = {
  // Use service name when in Docker, localhost when running locally
  url: process.env.KEYCLOAK_URL || 'http://keycloak:8080',
  realm: process.env.KEYCLOAK_REALM || 'todo-realm',
  clientId: process.env.KEYCLOAK_CLIENT_ID || 'todo-backend',
};

// Use userinfo endpoint instead of token introspection (doesn't require client secret)
export const getUserInfo = async (token: string) => {
  try {
    const response = await axios.get(
      `${keycloakConfig.url}/realms/${keycloakConfig.realm}/protocol/openid-connect/userinfo`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error('Failed to get user info:', error);
    return null;
  }
};