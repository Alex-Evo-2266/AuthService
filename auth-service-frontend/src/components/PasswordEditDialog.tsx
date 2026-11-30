import { Modal, Form, Spin, message, Input } from "antd";
import { useState } from "react";
import { useUserAPI } from "../api/users";
import { useTranslation } from "react-i18next";

export default function PasswordEditModal(
    { open, onClose, onSuccess }:{open: boolean, onClose:()=>void, onSuccess:()=>void}
) {
  const [form] = Form.useForm<{old: string, new: string}>();
  const [loading, setLoading] = useState(false);
  const {changePassword} = useUserAPI()
  const { t } = useTranslation();

  const handleOk = async () => {
    try {
        setLoading(true)
        const values = await form.validateFields();
        await changePassword({
            old_password: values.old,
            new_password: values.new
        });
        message.success(t("common.userUpdated"));
        setLoading(false)
        onSuccess();
        onClose();
    } catch (err) {
        message.error(t("common.userUpdateError"));
    }
  };

  return (
    <Modal
      open={open}
      title={t("dialogs.changePasswordTitle")}
      onCancel={onClose}
      onOk={handleOk}
      okText={t("common.save")}
      cancelText={t("common.cancel")}
    >
      {loading ? <Spin /> : (
        <Form form={form} layout="vertical">
          <Form.Item
            name="old"
            label={t("dialogs.oldPassword")}
            rules={[{ required: true, message: t("dialogs.oldPasswordRequired") }]}
          >
            <Input placeholder={t("dialogs.oldPasswordRequired")}/>
          </Form.Item>
          <Form.Item
            name="new"
            label={t("dialogs.newPassword")}
            rules={[{ required: true, message: t("dialogs.newPasswordRequired") }]}
          >
            <Input placeholder={t("dialogs.newPasswordRequired")}/>
          </Form.Item>
        </Form>
      )}
    </Modal>
  );
}

