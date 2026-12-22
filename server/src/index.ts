import "dotenv/config";
import express from "express";
import authRoutes from "./routes/auth.routes.js";

const app = express();
const PORT = 5000;

app.use(express.json());
app.use("/api/auth", authRoutes);

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});