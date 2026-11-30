import { useEffect, useState } from "react";
import { Table, Button, Popconfirm, message, Space, Pagination } from "antd";
import { useUserAPI } from "../api/users";
import type { UserSchema } from "../types";
import { ADD_USER, AUTH_SERVICE_PREFIX, DELETE_USER, EDIT_ROLE_USER, EDIT_USER } from "../const";
import RoleModal from "../components/RoleModal";
import { NavLink } from "react-router-dom";
import UserModal from "../components/UserEditModal";
import PasswordEditModal from "../components/PasswordEditDialog";
import { useAuth, usePrivilege } from "alex-evo-sh-auth";
import { useTranslation } from "react-i18next";
import VirtualList from 'rc-virtual-list';

const LIMIT = 10;

export default function Users() {
  const [users, setUsers] = useState<UserSchema[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(0);

  const {user} = useAuth()
  const { t } = useTranslation();
  const valid_add = usePrivilege(ADD_USER)
  const valid_edit = usePrivilege(EDIT_USER)
  const valid_delete = usePrivilege(DELETE_USER)
  const valid_edit_role = usePrivilege(EDIT_ROLE_USER)
  const [editRoleUserModal, setEditRoleUserModal] = useState<null | UserSchema>(null);
  const [editUserModal, setEditUserModal] = useState<null | UserSchema>(null);
  const [editPasswordModel, setEditPasswordModel] = useState<boolean>(false);
  const {getAllUsersPage, deleteUser} = useUserAPI(); // новый endpoint /all_by_page

  const fetchUsers = async (page: number = 1) => {
    setLoading(true);
    try {
      const { data } = await getAllUsersPage({ page, limit: LIMIT });
      setUsers(data.users);
      setTotal(data.total);
      setCurrentPage(page);
    } catch (err) {
      message.error(t("users.loadError"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(1);
  }, []);

  const handleDelete = async (id:string) => {
    try {
      await deleteUser(id);
      message.success(t("users.deleted"));
      fetchUsers(currentPage);
    } catch {
      message.error(t("common.deleteError"));
    }
  };

  const handleModal = () => {
    setEditRoleUserModal(null);
    setEditUserModal(null);
    setEditPasswordModel(false);
    fetchUsers(currentPage);
  }

  const handleModalCancel = () => {
    setEditRoleUserModal(null);
    setEditUserModal(null);
    setEditPasswordModel(false);
  };

  const columns = [
    { title: "ID", dataIndex: "id" },
    { title: t("common.name"), dataIndex: "name" },
    { title: t("common.email"), dataIndex: "email" },
    { title: t("common.role"), dataIndex: "role" },
    {
      title: t("common.actions"),
      render: (_:unknown, record: UserSchema) => (
        <Space>
          {(valid_edit || (user && user.userId === record.id)) &&
            <Button type="link" onClick={()=>setEditUserModal(record)}>{t("common.edit")}</Button>
          }
          {valid_edit_role && user && user.userId !== record.id &&
            <Button type="link" onClick={()=>setEditRoleUserModal(record)}>{t("users.editRole")}</Button>
          }
          {valid_edit_role && user && user.userId === record.id &&
            <Button type="link" onClick={()=>setEditPasswordModel(true)}>{t("users.editPassword")}</Button>
          }
          {valid_delete && user && user.userId !== record.id &&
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
      {valid_add &&
        <NavLink to={`${AUTH_SERVICE_PREFIX}/users/add`}>
          <Button type="primary" style={{ marginBottom: 16 }}>
            {t("users.addUser")}
          </Button>
        </NavLink>
      }

      <Table
        columns={columns}
        dataSource={users}
        rowKey="id"
        loading={loading}
        pagination={false}
        components={{
          body: () => (
            <VirtualList
              data={users}
              height={500}
              itemKey="id"
              itemHeight={50}
            >
              {(item) => (
                <tr key={item.id}>
                  {columns.map(col => (
                    <td key={col.dataIndex}>{item[col.dataIndex as keyof UserSchema]}</td>
                  ))}
                </tr>
              )}
            </VirtualList>
          ),
        }}
      />

      <div style={{ display:"flex", justifyContent:"center", marginTop:16 }}>
        <Pagination
          current={currentPage}
          pageSize={LIMIT}
          total={total}
          onChange={(page) => fetchUsers(page)}
          showSizeChanger={false}
        />
      </div>

      {editRoleUserModal &&
        <RoleModal open={editRoleUserModal !== null} user={editRoleUserModal} onClose={handleModalCancel} onSuccess={handleModal}/>
      }
      {editUserModal &&
        <UserModal open={editUserModal !== null} user={editUserModal} onClose={handleModalCancel} onSuccess={handleModal}/>
      }
      {editPasswordModel &&
        <PasswordEditModal open={editPasswordModel} onClose={handleModalCancel} onSuccess={handleModal}/>
      }
    </div>
  );
}