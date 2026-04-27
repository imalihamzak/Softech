const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const fs = require("fs");
const multer = require("multer");
const path = require("path");

const { db } = require("./config/database");
const { authMiddleware } = require("./middleware/auth");
const { publicAccessMiddleware } = require("./middleware/public-access");
const { maxFileSizeMb, maxVideoFileSizeMb } = require("./middleware/upload");

const settingsRoutes = require("./routes/public/settings");
const servicesRoutes = require("./routes/public/services");
const projectsRoutes = require("./routes/public/projects");
const blogsRoutes = require("./routes/public/blogs");
const teamRoutes = require("./routes/public/team");
const testimonialsRoutes = require("./routes/public/testimonials");
const careersRoutes = require("./routes/public/careers");
const contactsRoutes = require("./routes/public/contacts");

const authRoutes = require("./routes/auth");

const adminServicesRoutes = require("./routes/admin/services");
const adminProjectsRoutes = require("./routes/admin/projects");
const adminBlogsRoutes = require("./routes/admin/blogs");
const adminTeamRoutes = require("./routes/admin/team");
const adminTestimonialsRoutes = require("./routes/admin/testimonials");
const adminContactsRoutes = require("./routes/admin/contacts");
const adminApplicationsRoutes = require("./routes/admin/applications");
const adminCareerPositionsRoutes = require("./routes/admin/career-positions");
const adminSettingsRoutes = require("./routes/admin/settings");
const adminAnalyticsRoutes = require("./routes/admin/analytics");
const adminUploadsRoutes = require("./routes/admin/uploads");

const app = express();
const port = Number.parseInt(process.env.PORT || "4000", 10);
const nodeEnv = process.env.NODE_ENV || "development";
const appUrl = process.env.APP_URL;
const corsOrigins = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);
const uploadDir = process.env.UPLOAD_DIR || "./uploads";

function ensureUploadDirectories() {
  const uploadsDir = path.resolve(uploadDir);
  const resumesDir = path.join(uploadsDir, "resumes");

  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  if (!fs.existsSync(resumesDir)) {
    fs.mkdirSync(resumesDir, { recursive: true });
  }

  return uploadsDir;
}

async function ensureUserProfileColumns() {
  const hasProfileImage = await db.schema.hasColumn("users", "profile_image");

  if (!hasProfileImage) {
    await db.schema.table("users", (table) => {
      table.string("profile_image", 500).nullable().after("email");
    });
  }
}

function registerMiddleware(uploadsDir) {
  app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
  app.use(cors({ origin: corsOrigins, credentials: true }));
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true }));

  if (nodeEnv === "production") {
    const authLimiter = rateLimit({
      windowMs: 10 * 60 * 1000,
      max: 10,
      skipSuccessfulRequests: true,
      standardHeaders: true,
      legacyHeaders: false,
      message: {
        success: false,
        message: "Too many login attempts. Please try again in a few minutes.",
      },
    });

    const apiLimiter = rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 500,
      standardHeaders: true,
      legacyHeaders: false,
      skip: (req) => req.path.startsWith("/auth"),
    });

    app.use("/api/auth/login", authLimiter);
    app.use("/api", apiLimiter);
  }

  app.use("/assets", express.static(uploadsDir));
}

function registerRoutes() {
  const registerPublicRoute = (routePath, router) => {
    app.use(routePath, publicAccessMiddleware, router);
  };

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  registerPublicRoute("/api/settings", settingsRoutes);
  registerPublicRoute("/api/services", servicesRoutes);
  registerPublicRoute("/api/projects", projectsRoutes);
  registerPublicRoute("/api/blogs", blogsRoutes);
  registerPublicRoute("/api/team", teamRoutes);
  registerPublicRoute("/api/testimonials", testimonialsRoutes);
  registerPublicRoute("/api/careers", careersRoutes);
  registerPublicRoute("/api/contacts", contactsRoutes);

  app.use("/api/auth", authRoutes);

  app.use("/api/admin/services", authMiddleware, adminServicesRoutes);
  app.use("/api/admin/projects", authMiddleware, adminProjectsRoutes);
  app.use("/api/admin/blogs", authMiddleware, adminBlogsRoutes);
  app.use("/api/admin/team", authMiddleware, adminTeamRoutes);
  app.use("/api/admin/testimonials", authMiddleware, adminTestimonialsRoutes);
  app.use("/api/admin/contacts", authMiddleware, adminContactsRoutes);
  app.use("/api/admin/applications", authMiddleware, adminApplicationsRoutes);
  app.use("/api/admin/career-positions", authMiddleware, adminCareerPositionsRoutes);
  app.use("/api/admin/settings", authMiddleware, adminSettingsRoutes);
  app.use("/api/admin/analytics", authMiddleware, adminAnalyticsRoutes);
  app.use("/api/admin/uploads", authMiddleware, adminUploadsRoutes);

  app.use((_req, res) => {
    res.status(404).json({ success: false, message: "Route not found" });
  });

  app.use((err, _req, res, _next) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        const limitMb = err.field === "video" ? maxVideoFileSizeMb : maxFileSizeMb;
        const label = err.field === "video" ? "Video file" : "File";

        return res.status(413).json({
          success: false,
          message: `${label} is too large. Maximum allowed size is ${limitMb}MB.`,
        });
      }

      return res.status(400).json({
        success: false,
        message: err.message || "Upload failed.",
      });
    }

    if (err instanceof Error && err.message) {
      const isUploadValidationError =
        err.message.includes("is not allowed") ||
        err.message.includes("Only PDF and Word documents are allowed");

      if (isUploadValidationError) {
        return res.status(400).json({
          success: false,
          message: err.message,
        });
      }
    }

    console.error("Unhandled error:", err);
    res.status(500).json({ success: false, message: "Internal server error" });
  });
}

async function start() {
  const uploadsDir = ensureUploadDirectories();

  registerMiddleware(uploadsDir);
  registerRoutes();

  try {
    await db.raw("SELECT 1");
    await ensureUserProfileColumns();
    console.log("✓ Database connected");
  } catch (error) {
    console.error("✗ Database connection failed:", error);
    process.exit(1);
  }

  app.listen(port, () => {
    console.log(`✓ API server running at ${appUrl}`);
    console.log(`✓ Environment: ${nodeEnv}`);
  });
}

start();
