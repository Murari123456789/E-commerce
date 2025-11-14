const express = require("express");
const dotenv = require("dotenv");
const http = require("http");
dotenv.config();
const dbConnect = require("./config/dbConnect");
const { notFound, errorHandler } = require("./middlewares/errorHandler");
const authRouter = require("./routes/authRoutes");
const productRouter = require("./routes/productRoutes");
const uploadRouter = require("./routes/uploadRoutes");
const revenueRouter = require("./routes/revenue");
const saleProductsRouter = require("./routes/sale-products");
const contactRouter = require("./routes/contactRoutes");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");
const cors = require("cors");
const path = require("path");

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 5001;
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:5174";

app.use(morgan("dev"));
app.use(
  cors({
    origin: [
      FRONTEND_ORIGIN,
      "http://localhost:5173",
      "http://localhost:5174",
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allowedHeaders: [
      "Origin",
      "X-Requested-With",
      "Content-Type",
      "Accept",
      "Authorization",
      "Cache-Control",
      "Pragma",
      "If-None-Match",
      "If-Modified-Since"
    ],
    exposedHeaders: [
      "Cache-Control",
      "Pragma",
      "If-None-Match",
      "If-Modified-Since"
    ],
    maxAge: 86400 // 24 hours
  })
);
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Serve static files
app.use("/images", express.static(path.join(__dirname, "public/images")));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/user", authRouter);
app.use("/api/products", productRouter);
app.use("/api/upload", uploadRouter);
app.use("/api/revenue", revenueRouter);
app.use("/api/sale-products", saleProductsRouter);
app.use("/api/contact", contactRouter);

app.use(notFound);
app.use(errorHandler);

app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK", message: "Server is running" });
});

const startServer = async () => {
  try {
    await dbConnect();
    console.log("Database connected successfully");
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`CORS enabled for origin: ${FRONTEND_ORIGIN}`);
    });
  } catch (err) {
    console.error("Database connection failed:", err);
    process.exit(1);
  }
};

startServer();