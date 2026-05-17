const router = require("express").Router();
const multer = require("multer");
const path = require("path");
const { list, get, submit, grade } = require("../controllers/assignmentController");
const { authenticate, requireRole } = require("../middleware/auth");

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});
const upload = multer({ storage, limits: { fileSize: 20 * 1024 * 1024 } }); // 20 MB

router.use(authenticate);

router.get("/", list);
router.get("/:id", get);
router.post("/:id/submit", requireRole("student"), upload.single("file"), submit);
router.patch(
  "/:assignmentId/submissions/:studentId/grade",
  requireRole("lecturer"),
  grade
);

module.exports = router;
