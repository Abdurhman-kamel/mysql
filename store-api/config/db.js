import mysql from "mysql2/promise";

const config = {
  host: "localhost",
  port: 3306,
  user: "root",
  password: "",
};

export const db = mysql.createPool({
  ...config,
  database: "StoreDB",
});
