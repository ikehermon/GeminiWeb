import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();

// 讓 __dirname 在 ES module 可用
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 解析 JSON
app.use(express.json());

// 提供 public 資料夾（前端頁面）
app.use(express.static(path.join(__dirname, "public")));

// 測試用
app.get("/test", (req, res) => {
  res.json({ message: "Server is running" });
});

// Gemini API 生成路由
app.post("/generate", async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1/models/gemini-2.0-flash:generateContent?key=" +
        process.env.GEMINI_API_KEY,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }]
            }
          ]
        })
      }
    );

    const data = await response.json();

    if (data.error) {
      return res.status(500).json({ error: data.error.message });
    }

    const text =
      data.candidates?.[0]?.content?.parts?.[0]?.text || "無回應";

    res.json({ result: text });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// 必須使用雲端給的 PORT
const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log("伺服器啟動：http://localhost:" + PORT);
});
