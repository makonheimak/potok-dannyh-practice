import mysql from "mysql2/promise";
import { createApp } from "./app.js";
import { MySqlPatentRepository } from "./repositories/mysqlPatentRepository.js";

const port = Number(process.env.PORT ?? 3000);
const pool = mysql.createPool({
  host: process.env.DB_HOST ?? "localhost",
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER ?? "potok",
  password: process.env.DB_PASSWORD ?? "potok_password",
  database: process.env.DB_NAME ?? "potok_data",
  charset: "utf8mb4",
  connectionLimit: 10,
  waitForConnections: true,
  queueLimit: 0,
});

const app = createApp({
  repository: new MySqlPatentRepository(pool),
});

app.listen(port, () => {
  console.log(`Potok Dannyh API is running on port ${port}`);
});
