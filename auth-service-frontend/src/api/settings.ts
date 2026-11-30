import { api } from './axios';
import type { UserSettings, SettingMeta } from '../types';

export const useSettingsAPI = () => {

    const getSettings = () => api.get<UserSettings>("/oauth/settings");
    const getSetting = (key: string) => api.get<{ key: string; value: string }>(`/oauth/settings/${key}`);
    const getSettingsMeta = () => api.get<{ settings: SettingMeta[] }>("/oauth/settings/meta");
    const updateSettings = (settings: Record<string, string>) => api.patch<UserSettings>("/oauth/settings", { settings });
    const updateSetting = (key: string, value: string) => api.put<UserSettings>(`/oauth/settings/${key}`, { value });

    return {
        getSettings, getSetting, getSettingsMeta, updateSettings, updateSetting
    }
}
