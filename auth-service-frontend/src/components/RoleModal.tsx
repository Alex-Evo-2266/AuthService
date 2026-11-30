import { Modal, Form, Select, Spin, message } from "antd";
import { useEffect, useState } from "react";
import { useRoleAPI } from "../api/role";
import type { Role, UserSchema } from "../types";
import { useUserAPI } from "../api/users";
import { useTranslation } from "react-i18next";

export default function RoleModal(
    { open, onClose, user, onSuccess }:{open: boolean, onClose:()=>void, user:UserSchema, onSuccess:()=>void}
) {
  const [form] = Form.useForm<{role: string}>();
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(false);
  const {changeRole} = useUserAPI()
  const { t } = useTranslation();
  const {getRoles} = useRoleAPI()

  // загрузить все роли при открытии
    useEffect(() => {
        if (open) {
            console.log(user)
            setLoading(true);
            getRoles()
                .then(res => setRoles(res.data.roles))   
                .catch(() => message.error(t("dialogs.rolesLoadError")))
                .finally(() => setLoading(false));   
        }
    }, [open, user]);

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      // Отправляем: id пользователя и id роли + id привилегий
      await changeRole({
        id: user.id,
        role: values.role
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
      title={t("dialogs.editRoleTitle", { name: user.name || "" })}
      onCancel={onClose}
      onOk={handleOk}
      okText={t("common.save")}
      cancelText={t("common.cancel")}
    >
      {loading ? <Spin /> : (
        <Form form={form} layout="vertical">
          <Form.Item
            name="role"
            label={t("common.role")}
            rules={[{ required: true, message: t("dialogs.roleRequired") }]}
          >
            <Select
                    style={{ width: '100%' }}
                    placeholder={t("dialogs.selectRole")}
            >
            {
                roles.map((item, index)=>(
                    <Select.Option key={index} label={item.role_name} value={item.role_name}>{item.role_name}</Select.Option>
                ))
            }
            </Select>
          </Form.Item>
        </Form>
      )}
    </Modal>
  );
}

