// Real backend bilan ishlaydi. utils/api.js dagi authAPI'ni ekspozitsiya qiladi.
import { authAPI } from './api';

export const isLoggedIn = () => authAPI.isLoggedIn();
export const getUser    = () => authAPI.cachedUser();
export const logout     = () => authAPI.logout();
export const login      = (username, password) => authAPI.login(username, password);
export const refreshMe  = () => authAPI.me();
