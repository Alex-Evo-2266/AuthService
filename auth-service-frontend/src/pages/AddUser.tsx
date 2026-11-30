import { Form, Input, Button, message, Card } from "antd";
import { useUserAPI } from "../api/users";
import { useNavigate } from "react-router-dom";
import type { UserForm } from "../types";
import { AUTH_SERVICE_PREFIX } from "../const";
import { useTranslation } from "react-i18next";

export default function AddUser() {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const {addUser} = useUserAPI()
  const { t } = useTranslation();

  const onFinish = async (values:UserForm) => {
    try {
      await addUser(values);
      message.success(t("addUser.added"));
      navigate(`${AUTH_SERVICE_PREFIX}/users`);
    } catch {
      message.error(t("addUser.addError"));
    }
  };

  return (
    <div style={{width: "100%", display: "flex", justifyContent: "center"}}>
      <Card title={t("addUser.title")} style={{ maxWidth: 400, minWidth: 300 }}>
        <Form layout="vertical" form={form} onFinish={onFinish}>
          <Form.Item name="name" label={t("common.name")} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="email" label="Email" rules={[{ type: "email" }]}>
            <Input />
          </Form.Item>
          <Form.Item name="password" label={t("common.password")} rules={[{ required: true }]}>
            <Input.Password />
          </Form.Item>
          <Button type="primary" htmlType="submit">{t("common.create")}</Button>
        </Form>
      </Card>
    </div>
    
  );
}
