export type DatabaseKind = "oracle" | "mysql";

export interface DbCredentials {
  kind: DatabaseKind;
  host: string;
  port: string;
  /** Oracle service/SID or MySQL database name */
  database: string;
  username: string;
  password: string;
}

export function defaultCredentials(kind: DatabaseKind): DbCredentials {
  return {
    kind,
    host: "",
    port: kind === "oracle" ? "1521" : "3306",
    database: "",
    username: "",
    password: "",
  };
}

export function databaseLabel(kind: DatabaseKind): string {
  return kind === "oracle" ? "Oracle" : "MySQL";
}

export function isDbCredentialsComplete(
  creds: DbCredentials | null
): creds is DbCredentials {
  if (!creds) {
    return false;
  }
  return (
    creds.host.trim() !== "" &&
    creds.port.trim() !== "" &&
    creds.database.trim() !== "" &&
    creds.username.trim() !== "" &&
    creds.password.trim() !== ""
  );
}
