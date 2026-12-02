import express from "express";
const app = express();
const PORT: number = 3000;
app.use(express.json());
app.get("/", (req, res) => {
    res.json({ message: "Welcome to the Library Management API" });
});
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});