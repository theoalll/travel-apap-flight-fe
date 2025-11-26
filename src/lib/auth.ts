import type { EndUser } from '@/interfaces/auth/auth.interface'
import {clearLocalStorage, getLocalStorage, setLocalStorage} from './local.storage';

export function setAccessToken(token: string) {
  setLocalStorage<string>('token', token);
}

export function getAccessToken(): string | null {
  return getLocalStorage<string>('token');
}

export function setCurrentEndUser(endUser: EndUser) {
  setLocalStorage<EndUser>('endUser', endUser);
}

export function getCurrentEndUser(): EndUser | null {
  return getLocalStorage<EndUser>('endUser');
}

export function clearAuthSession() {
  clearLocalStorage();
}

export function isAuthenticated(): boolean {
  const token = getAccessToken();
  const endUser = getCurrentEndUser();
  return !!(token && endUser);
}

export function isAdmin(): boolean {
  const endUser = getCurrentEndUser();
  const role = endUser?.role;
  if (!role) return false;
  return role.toUpperCase() === "SUPERADMIN";
}
