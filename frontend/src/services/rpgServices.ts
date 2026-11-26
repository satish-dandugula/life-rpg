import { apiFetch } from './api';
import {
  User,
  Character,
  Streak,
  Quest,
  QuestCompletionResult,
  ShopItem,
  InventoryItem,
  HistoryItem,
} from '../types';

// Authentication API
export const authApi = {
  register: (data: { username: string; email: string; password: string; character_name?: string }) =>
    apiFetch<{ access_token: string; token_type: string; user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  login: (data: { username_or_email: string; password: string }) =>
    apiFetch<{ access_token: string; token_type: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getMe: () =>
    apiFetch<{ user: User; character: Character | null; streak: { current_streak: number; longest_streak: number } }>('/auth/me'),
};

// Quest API
export const questApi = {
  getQuests: (isCompleted?: boolean, category?: string) => {
    const params = new URLSearchParams();
    if (isCompleted !== undefined) params.append('is_completed', String(isCompleted));
    if (category) params.append('category', category);
    const queryString = params.toString() ? `?${params.toString()}` : '';
    return apiFetch<Quest[]>(`/quests${queryString}`);
  },

  createQuest: (data: { title: string; description?: string; category: string; difficulty: string }) =>
    apiFetch<Quest>('/quests', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateQuest: (id: number, data: { title?: string; description?: string; category?: string; difficulty?: string }) =>
    apiFetch<Quest>(`/quests/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteQuest: (id: number) =>
    apiFetch<{ message: string; id: number }>(`/quests/${id}`, {
      method: 'DELETE',
    }),

  completeQuest: (id: number) =>
    apiFetch<QuestCompletionResult>(`/quests/${id}/complete`, {
      method: 'POST',
    }),
};

// Character API
export const characterApi = {
  getCharacter: () => apiFetch<Character>('/character'),
  updateCharacter: (data: { name?: string }) =>
    apiFetch<Character>('/character', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
};

// Streak API
export const streakApi = {
  getStreak: () => apiFetch<Streak>('/streak'),
};

// Shop & Bazaar API
export const shopApi = {
  getItems: () => apiFetch<ShopItem[]>('/shop/items'),
  purchaseItem: (id: number) =>
    apiFetch<{ message: string; item: ShopItem; quantity_owned: number; remaining_gold: number; transaction_id: number }>(
      `/shop/items/${id}/purchase`,
      { method: 'POST' }
    ),
};

// Inventory API
export const inventoryApi = {
  getInventory: () => apiFetch<InventoryItem[]>('/inventory'),
};

// History API
export const historyApi = {
  getHistory: () => apiFetch<HistoryItem[]>('/history'),
};

// Administrator API
export const adminApi = {
  login: (data: { email_or_username: string; password: string }) =>
    apiFetch<{ access_token: string; token_type: string; user: User }>('/admin/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getMe: () =>
    apiFetch<User>('/admin/me'),

  getStats: () =>
    apiFetch<import('../types').AdminDashboardStats>('/admin/dashboard/stats'),

  getUsers: (params?: { search?: string; status?: string; page?: number; page_size?: number }) => {
    const q = new URLSearchParams();
    if (params?.search) q.append('search', params.search);
    if (params?.status && params.status !== 'all') q.append('status', params.status);
    if (params?.page) q.append('page', String(params.page));
    if (params?.page_size) q.append('page_size', String(params.page_size));
    const qs = q.toString() ? `?${q.toString()}` : '';
    return apiFetch<import('../types').AdminUserListResponse>(`/admin/users${qs}`);
  },

  updateUserStatus: (userId: number, isActive: boolean) =>
    apiFetch<import('../types').AdminUserListItem>(`/admin/users/${userId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ is_active: isActive }),
    }),
};
