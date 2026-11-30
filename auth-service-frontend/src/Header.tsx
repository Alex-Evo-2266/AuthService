import { Link, useLocation } from "react-router-dom";
import { Layout, Menu } from "antd";
import { AUTH_SERVICE_PREFIX } from "./const";
import { useAuth } from "alex-evo-sh-auth";
import { useTranslation } from "react-i18next";
const { Header } = Layout;

export function HeaderComponent() {
  const location = useLocation()
  const { logout, user } = useAuth();
  const { t } = useTranslation();

  return (
      <Header>
        <Menu theme="dark" mode="horizontal" selectedKeys={[location.pathname]}>
          {user && (
            <>
                <Menu.Item key={`${AUTH_SERVICE_PREFIX}/users`}>
                  <Link to={`${AUTH_SERVICE_PREFIX}/users`}>{t("navigation.users")}</Link>
                </Menu.Item>

                <Menu.Item key={`${AUTH_SERVICE_PREFIX}/roles`}>
                  <Link to={`${AUTH_SERVICE_PREFIX}/roles`}>{t("navigation.roles")}</Link>
                </Menu.Item>

                <Menu.Item key={`${AUTH_SERVICE_PREFIX}/privileges`}>
                  <Link to={`${AUTH_SERVICE_PREFIX}/privileges`}>{t("navigation.privileges")}</Link>
                </Menu.Item>

                <Menu.Item key={`${AUTH_SERVICE_PREFIX}/sessions`}>
                  <Link to={`${AUTH_SERVICE_PREFIX}/sessions`}>{t("navigation.sessions")}</Link>
                </Menu.Item>

                <Menu.Item key={`${AUTH_SERVICE_PREFIX}/email-configs`}>
                  <Link to={`${AUTH_SERVICE_PREFIX}/email-configs`}>{t("navigation.emailConfigs")}</Link>
                </Menu.Item>

                <Menu.Item key={`${AUTH_SERVICE_PREFIX}/clients`}>
                  <Link to={`${AUTH_SERVICE_PREFIX}/clients`}>{t("navigation.clients")}</Link>
                </Menu.Item>

                <Menu.Item key={`${AUTH_SERVICE_PREFIX}/settings`}>
                  <Link to={`${AUTH_SERVICE_PREFIX}/settings`}>{t("navigation.settings")}</Link>
                </Menu.Item>

                <Menu.Item key="logout" onClick={logout}>
                  {t("navigation.logout")}
                </Menu.Item>
            </>
          )}
        </Menu>
      </Header>
  );
}
