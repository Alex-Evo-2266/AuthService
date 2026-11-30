import { Modal, Form, message, Input } from "antd";
import { useEffect } from "react";
import type { UserSchema } from "../types";
import { useUserAPI } from "../api/users";
import { useTranslation } from "react-i18next";

export default function UserModal(
    { open, onClose, user, onSuccess }:{open: boolean, onClose:()=>void, user:UserSchema, onSuccess:()=>void}
) {
  const [form] = Form.useForm<{name: string, email: string}>();
  const {editUser} = useUserAPI()
  const { t } = useTranslation();

  // загрузить все роли при открытии
    useEffect(() => {
        if (open) {
            form.setFields([
                {name: "name", value: user.name},
                {name: "email", value: user.email},
            ])
        }
    }, [open, user]);

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      // Отправляем: id пользователя и id роли + id привилегий
      await editUser(user.id, {
        name: values.name,
        email: values.email
      });
      message.success(t("common.userUpdated"));
      onSuccess();
      onClose();
    } catch (err) {
      message.error(t("common.userUpdateError"));
    }
  };

  return (
    <Modal
      open={open}
      title={t("dialogs.editUserTitle", { name: user.name || "" })}
      onCancel={onClose}
      onOk={handleOk}
      okText={t("common.save")}
      cancelText={t("common.cancel")}
    >
        <Form layout="vertical" form={form}>
          <Form.Item name="name" label={t("common.name")} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="email" label="Email" rules={[{ type: "email" }]}>
            <Input />
          </Form.Item>
        </Form>
    </Modal>
  );
}

