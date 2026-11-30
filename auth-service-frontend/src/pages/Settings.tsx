import { useEffect, useState } from "react";
import { Card, Select, Space, Spin, Typography, message } from "antd";
import { useTranslation } from "react-i18next";
import { useSettingsAPI } from "../api/settings";
import type { UserSettings, SettingMeta } from "../types";

const { Title } = Typography;

interface LanguageSectionProps {
  settings: UserSettings;
  meta: SettingMeta[];
  saving: boolean;
  onChange: (value: string) => void;
}

function LanguageSection({ settings, meta, saving, onChange }: LanguageSectionProps) {
  const { t } = useTranslation();
  const languageMeta = meta.find((m) => m.key === "language");
  const options = languageMeta?.allowed_values ?? [];

  return (
    <Card title={t("settings.language.title")}>
      <Space direction="vertical" style={{ width: "100%" }}>
        <span>{t("settings.language.label")}</span>
        <Select
          style={{ width: 220 }}
          loading={saving}
          disabled={saving}
          value={settings.language}
          onChange={onChange}
          options={options.map((value) => ({
            value,
            label: t(`settings.language.${value}`, { defaultValue: value }),
          }))}
        />
      </Space>
    </Card>
  );
}

/**
 * Страница настроек. Разделы описаны декларативно — новые разделы
 * (внешний вид, уведомления и т.д.) добавляются новым компонентом
 * в массив без переработки страницы.
 */
export default function SettingsPage() {
  const { getSettings, getSettingsMeta, updateSetting } = useSettingsAPI();
  const { t, i18n } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<UserSettings>({});
  const [meta, setMeta] = useState<SettingMeta[]>([]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [settingsResp, metaResp] = await Promise.all([
          getSettings(),
          getSettingsMeta(),
        ]);
        setSettings(settingsResp.data);
        setMeta(metaResp.data.settings);
      } catch {
        message.error(t("settings.loadError"));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const changeLanguage = async (value: string) => {
    setSaving(true);
    try {
      const { data } = await updateSetting("language", value);
      setSettings(data);
      // переключаем интерфейс без перезагрузки страницы
      await i18n.changeLanguage(value);
      message.success(t("settings.saved"));
    } catch {
      message.error(t("settings.saveError"));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Spin />;
  }

  return (
    <div>
      <Title level={2}>{t("settings.title")}</Title>
      <Space direction="vertical" size="middle" style={{ width: "100%" }}>
        <LanguageSection
          settings={settings}
          meta={meta}
          saving={saving}
          onChange={changeLanguage}
        />
      </Space>
    </div>
  );
}
