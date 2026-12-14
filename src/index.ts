import express, { type Request, type Response } from "express";
import cors from "cors";
import { createPool, type QueryResult } from "mysql2";
import dotenv from 'dotenv';
dotenv.config();


const app = express();
app.use(cors());
app.use(express.json());

const port = Number(process.env.PORT) || 3000;

function requireEnv(name: string): string {
    const value = process.env[name];
    if (!value) {
        throw new Error(`Missing required environment variable: ${name}`);
    }
    return value;
}

const db = createPool({
    host: process.env.MYSQL_HOST || "localhost",
    port: Number(process.env.MYSQL_PORT) || 3306,
    user: requireEnv("MYSQL_USER"),
    password: requireEnv("MYSQL_PASSWORD"),
    database: requireEnv("MYSQL_DATABASE"),
    waitForConnections: true,
    connectionLimit: 10,
    allowPublicKeyRetrieval: true,

});

db.getConnection((err, conn) => {
    if (err) {
        console.error("Error connecting to database:", err);
        process.exit(1);
    }
    console.log("Connected to database!");
    conn.release();
});


app.get("/", (req: Request, res: Response) => {
    const query: string = "SELECT * FROM todos";
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        return res.status(200).json({ data: results });
    })
});

app.post("/", (req: Request, res: Response) => {
    const { id, title, isDone } = req.body;

    const query = `
    INSERT INTO todos (id, title, isDone)
    VALUES (?, ?, ?)
    ON DUPLICATE KEY UPDATE
      title = VALUES(title),
      isDone = VALUES(isDone)
  `;

    db.query(query, [id, title, isDone], (err, results: QueryResult) => {
        if (err) return res.status(500).json({ error: err.message });
        return res.status(200).json({ data: results, message: "Inserted Successfully...." });
    })
});

app.delete("/:id", (req: Request, res: Response) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
        return res.status(400).json({ error: "Invalid todo id" });
    }

    const query = "DELETE FROM todos WHERE id = ?";
    db.query(query, [id], (err, results: QueryResult) => {
        if (err) return res.status(500).json({ error: err.message });
        return res.status(200).json({ data: results, message: "Deleted Successfully" });
    });
});

app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on port ${port}`);
});