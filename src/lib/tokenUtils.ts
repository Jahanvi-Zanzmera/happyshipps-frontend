export const isTokenExpired = (token: string): boolean => {
    // Implement token expiration check logic, e.g., decode the token and check the expiry date
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const expiry = payload.exp * 1000;
        return Date.now() > expiry;
    } catch (e) {
        return true; // If decoding fails, assume token is expired
    }
};
