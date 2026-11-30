import { useEffect, useState } from "react";
import { Table, Button, Popconfirm, message, Space, Typography, Modal, Form, Input } from "antd";
import { useRoleAPI } from "../api/role";
import type { Role } from "../types";
import { EDIT_ROLE } from "../const";
import RolePrivilegeModal from "../components/RolePrivilegeModal";
import { usePrivilege } from "alex-evo-sh-auth";
import { useTranslation } from "react-i18next";

export default function Roles() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const valid_privilege = usePrivilege(EDIT_ROLE)
  const { t } = useTranslation();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [modalEditVisible, setModalEditVisible] = useState<null | Role>(null);
  const {getRoles, deleteRole, addRole} = useRoleAPI()
  const [form] = Form.useForm();

  const fetchRoles = async () => {
    setLoading(true);
    try {
      const { data } = await getRoles();
      setRoles(data.roles);
    } catch (err) {
      message.error(t("users.loadError"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const handleDelete = async (id:string) => {
    try {
      await deleteRole(id);
      message.success(t("users.deleted"));
      fetchRoles();
    } catch {
      message.error(t("common.deleteError"));
    }
  };

  const handleAdd = () => {
    form.resetFields();
    setIsModalVisible(true);
  }

  const handleModalOk = async () => {
      try {
        const values = await form.validateFields();
        await addRole(values); // values: { privilege: string }
        message.success(t("roles.privilegeAdded"));
        setIsModalVisible(false);
        fetchRoles();
      } catch (err) {
        if (err instanceof Error) {
          message.error(err.message);
        } else {
          message.error(t("roles.privilegeAddError"));
        }
      }
    };
  
    const handleModalCancel = () => {
      setIsModalVisible(false);
    };

    const handleModalPrivileges = () => {
      setModalEditVisible(null);
      fetchRoles();
    }

    const handleModalPrivilegesCancel = () => {
      setModalEditVisible(null);
    };

  const columns = [
    { title: "ID", dataIndex: "id" },
    { title: t("roles.title"), dataIndex: "role_name" },
    { title: t("common.privileges"),
        render: (_:unknown, record: Role) => {
            const data = record.privileges
            return(<Typography>{data.map(i=>i.privilege).join(", ")}</Typography>)
        }
    },
    {
      title: t("common.actions"),
      render: (_:unknown, record: Role) => ( valid_privilege &&
        <Space>
          <Button type="link" onClick={()=>setModalEditVisible(record)}>{t("common.edit")}</Button>
          <Popconfirm
            title={t("users.deleteConfirm")}
            onConfirm={() => handleDelete(record.id)}
          >
            <Button type="link" danger>{t("common.delete")}</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
        {
            valid_privilege &&
            <Button onClick={handleAdd} type="primary" style={{ marginBottom: 16 }}>
                {t("roles.add")}
            </Button>
        }
        <Table
        loading={loading}
        columns={columns}
        dataSource={roles}
        rowKey="id"
        />
        <Modal
            title={t("roles.addTitle")}
            visible={isModalVisible}
            onOk={handleModalOk}
            onCancel={handleModalCancel}
            okText={t("common.save")}
            cancelText={t("common.cancel")}
        >
            <Form form={form} layout="vertical">
            <Form.Item
                name="role_name"
                label={t("roles.roleLabel")}
                rules={[{ required: true, message: t("roles.roleRequired") }]}
            >
                <Input placeholder={t("roles.rolePlaceholder")} />
            </Form.Item>
            </Form>
        </Modal>
        {
            modalEditVisible && 
            <RolePrivilegeModal role={modalEditVisible} onSuccess={handleModalPrivileges} onClose={handleModalPrivilegesCancel} open={modalEditVisible !== null}/>
        }
    </div>
    
  );
}
