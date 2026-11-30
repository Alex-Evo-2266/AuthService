import { useEffect, useState } from "react";
import { Table, Button, Popconfirm, message, Space, Modal, Form, Input } from "antd";
import { useRoleAPI } from "../api/role";
import type { Privilege } from "../types";
import { usePrivilegesAPI } from "../api/privileges";
import { EDIT_ROLE } from "../const";
import { usePrivilege } from "alex-evo-sh-auth";
import { useTranslation } from "react-i18next";

export default function Privileges() {
  const [roles, setRoles] = useState<Privilege[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const valid_privilege = usePrivilege(EDIT_ROLE)
  const { t } = useTranslation();
  const {getPrivileges, addPrivilege} = usePrivilegesAPI()
  const {deleteRole} = useRoleAPI()

  const fetchPrivileges = async () => {
    setLoading(true);
    try {
      const { data } = await getPrivileges();
      setRoles(data.privileges);
    } catch (err) {
      message.error(t("users.loadError"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrivileges();
  }, []);

  const handleDelete = async (id:string) => {
    try {
      await deleteRole(id);
      message.success(t("users.deleted"));
      fetchPrivileges();
    } catch {
      message.error(t("common.deleteError"));
    }
  };

  const handleAdd = async () => {
    form.resetFields();
    setIsModalVisible(true);
  }

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      await addPrivilege(values); // values: { privilege: string }
      message.success(t("privilegesPage.added"));
      setIsModalVisible(false);
      fetchPrivileges();
    } catch (err) {
      if (err instanceof Error) {
        message.error(err.message);
      } else {
        message.error(t("privilegesPage.addError"));
      }
    }
  };

  const handleModalCancel = () => {
    setIsModalVisible(false);
  };

  const columns = [
    { title: "ID", dataIndex: "id" },
    { title: t("common.privileges"), dataIndex: "privilege" },
    {
      title: t("common.actions"),
      render: (_:unknown, record: Privilege) => (
        <Space>
            {
                valid_privilege && 
                <Popconfirm
                    title={t("users.deleteConfirm")}
                    onConfirm={() => handleDelete(record.id)}
                >
                    <Button type="link" danger>{t("common.delete")}</Button>
                </Popconfirm>
            }
        </Space>
      ),
    },
  ];

  return (
    <div>
    {
        valid_privilege &&
        <Button onClick={handleAdd} type="primary" style={{ marginBottom: 16 }}>
            {t("privilegesPage.add")}
        </Button>
    }
    <Table
      loading={loading}
      columns={columns}
      dataSource={roles}
      rowKey="id"
    />
    <Modal
        title={t("privilegesPage.addTitle")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
        okText={t("common.save")}
        cancelText={t("common.cancel")}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="privilege"
            label={t("privilegesPage.label")}
            rules={[{ required: true, message: t("privilegesPage.required") }]}
          >
            <Input placeholder={t("privilegesPage.placeholder")} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
    
  );
}
