export interface UserForm {
name: string;
password: string;
email: string;
}


export interface UserSchema {
id: string;
name: string;
email?: string | null;
role: string;
image_url?: string | null;
host?: string | null;
}


export interface UserEditSchema {
name: string;
email?: string;
}


export interface UserEditLevelSchema {
id: string;
role: string;
}


export interface UserEditPasswordSchema {
old_password: string;
new_password: string;
}

export interface UsersDataSchema {
users: UserSchema[]
limit: number
next_cursor: string | null
total: number
}

export interface UsersDataSchemaPage{
    users: UserSchema[]
    limit: number
    offset: number
    total: number
}

export interface CreateRole {
role_name: string
}

export interface Privilege {
    id: string
    privilege: string
}

export interface Role {
    id: string
    role_name: string
    privileges: Privilege[]
}

export interface RoleList {
    roles: Role[]
}

export interface PrivilegeForm{
    privilege: string
}

export interface EditPrivilegeRoleForm{
    role_name: string
    privileges: PrivilegeForm[]
}

export interface PrivilegeSchemaList{
    privileges: Privilege[]
}
export interface Session {
  id: string;
  service: string;
  host: string
  expires_at: Date
}

export interface SessionResp {
    sessions: Session[]
}

export interface ConfigItem {
    key: string
    value: string
    type: string
    tag: string
}

export interface MessageData {
    message: string,
    email: string,
    subject: string
}


export interface Client {
  id: string;
  name: string;
  redirect_uri: string;
}

export interface ClientCreate {
  name: string;
  redirect_uri: string;
}

export interface ClientUpdate {
  name?: string | null;
  redirect_uri?: string | null;
}
export interface UserSettings {
  language?: string;
  [key: string]: string | undefined;
}

export interface SettingMeta {
  key: string;
  default: string;
  allowed_values?: string[] | null;
}
