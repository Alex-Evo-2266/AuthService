import { Modal, Form, Select, Spin, message } from "antd";
import { useEffect, useState } from "react";
import { useRoleAPI } from "../api/role";
import type { Privilege, Role } from "../types";
import { usePrivilegesAPI } from "../api/privileges";
import { useTranslation } from "react-i18next";

export default function RolePrivilegeModal(
    { open, onClose, role, onSuccess }:{open: boolean, onClose:()=>void, role:Role, onSuccess:()=>void}
) {
  const [form] = Form.useForm<{privileges: string[]}>();
  const [preveliges, setPreveliges] = useState<Privilege[]>([]);
  const [loading, setLoading] = useState(false);
  const {getPrivileges} = usePrivilegesAPI()
  const { t } = useTranslation();
  const {editRole} = useRoleAPI()

  // загрузить все роли при открытии
    useEffect(() => {
        if (open) {
            form.setFieldValue("privileges", role.privileges.map(i=>i.privilege))
            setLoading(true);
            getPrivileges()
                .then(res => setPreveliges(res.data.privileges))   
                .catch(() => message.error(t("dialogs.privilegesLoadError")))
                .finally(() => setLoading(false));   
        }
    }, [open, role]);

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      // Отправляем: id пользователя и id роли + id привилегий
      const prev = preveliges.filter(item=>values.privileges.includes(item.privilege))
      await editRole({
        role_name: role.role_name,
        privileges: prev
      });
      message.success(t("dialogs.privilegesUpdated"));
      onSuccess();
      onClose();
    } catch (err) {
      message.error(t("dialogs.privilegesUpdateError"));
    }
  };

  return (
    <Modal
      open={open}
      title={t("dialogs.editPrivilegesTitle", { name: role.role_name || "" })}
      onCancel={onClose}
      onOk={handleOk}
      okText={t("common.save")}
      cancelText={t("common.cancel")}
    >
      {loading ? <Spin /> : (
        <Form form={form} layout="vertical">
          <Form.Item
            name="privileges"
            label={t("common.privileges")}
            rules={[{ required: true, message: t("dialogs.privilegesRequired") }]}
          >
            <Select
                    mode="multiple"
                    style={{ width: '100%' }}
                    placeholder={t("dialogs.selectPrivileges")}
            >
            {
                preveliges.map((item, index)=>(
                    <Select.Option key={index} label={item.privilege} value={item.privilege}>{item.privilege}</Select.Option>
                ))
            }
            </Select>
          </Form.Item>
        </Form>
      )}
    </Modal>
  );
}

