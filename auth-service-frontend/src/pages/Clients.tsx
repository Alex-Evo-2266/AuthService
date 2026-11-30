import { useEffect, useState } from "react";
import { Table, Button, Popconfirm, message, Space, Modal, Form, Input } from "antd";
import { useClientsAPI } from "../api/clients"
import { usePrivilege } from "alex-evo-sh-auth";
import { EDIT_ROLE } from "../const"; // если нужен привилегия для редактирования
import type { Client } from "../types";
import { useTranslation } from "react-i18next";

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null); // для редактирования
  const [form] = Form.useForm();
  const { t } = useTranslation();

  const valid_privilege = usePrivilege(EDIT_ROLE);
  const { getClients, addClient, updateClient, deleteClient } = useClientsAPI();

  const fetchClients = async () => {
    setLoading(true);
    try {
      const {data} = await getClients();
      setClients(data);
    } catch (err) {
      message.error(t("clientsPage.loadError"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const handleDelete = async (id: string) => {
    try {
      await deleteClient(id);
      message.success(t("clientsPage.deleted"));
      fetchClients();
    } catch {
      message.error(t("clientsPage.deleteError"));
    }
  };

  const handleAdd = () => {
    form.resetFields();
    setEditingClient(null);
    setIsModalVisible(true);
  };

  const handleEdit = (client: Client) => {
    setEditingClient(client);
    form.setFieldsValue(client);
    setIsModalVisible(true);
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      if (editingClient) {
        await updateClient(editingClient.id, values);
        message.success(t("clientsPage.updated"));
      } else {
        await addClient(values);
        message.success(t("clientsPage.added"));
      }
      setIsModalVisible(false);
      fetchClients();
    } catch (err) {
      if (err instanceof Error) {
        message.error(err.message);
      } else {
        message.error(t("clientsPage.saveError"));
      }
    }
  };

  const handleModalCancel = () => {
    setIsModalVisible(false);
  };

  const columns = [
    { title: "ID", dataIndex: "id" },
    { title: t("common.name"), dataIndex: "name" },
    { title: "Redirect URI", dataIndex: "redirect_uri" },
    {
      title: t("common.actions"),
      render: (_: unknown, record: Client) => (
        <Space>
          {valid_privilege && (
            <>
              <Button type="link" onClick={() => handleEdit(record)}>
                {t("common.editLong")}
              </Button>
              <Popconfirm
                title={t("clientsPage.deleteConfirm")}
                onConfirm={() => handleDelete(record.id)}
              >
                <Button type="link" danger>
                  {t("common.delete")}
                </Button>
              </Popconfirm>
            </>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      {valid_privilege && (
        <Button onClick={handleAdd} type="primary" style={{ marginBottom: 16 }}>
          {t("clientsPage.add")}
        </Button>
      )}
      <Table loading={loading} columns={columns} dataSource={clients} rowKey="id" />

      <Modal
        title={editingClient ? t("clientsPage.editTitle") : t("clientsPage.addTitle")}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
        okText={t("common.save")}
        cancelText={t("common.cancel")}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label={t("common.name")}
            rules={[{ required: true, message: t("clientsPage.nameRequired") }]}
          >
            <Input placeholder={t("clientsPage.namePlaceholder")} />
          </Form.Item>
          <Form.Item
            name="redirect_uri"
            label="Redirect URI"
            rules={[{ required: true, message: t("clientsPage.redirectRequired") }]}
          >
            <Input placeholder="https://example.com/callback" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}