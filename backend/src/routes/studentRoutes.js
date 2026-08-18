const express = require("express");
const upload = require("../middleware/upload");
const { authenticate, requireRole } = require("../middleware/auth");
const {
  listStudents,
  getStudent,
  getMyStudent,
  createStudent,
  updateStudent,
  deleteStudent,
} = require("../controllers/studentController");

const router = express.Router();

router.use(authenticate);

// Registered before "/:id" so "me" isn't swallowed by the :id param route.
router.get("/me", getMyStudent);

router.get("/", requireRole("admin"), listStudents);
router.get("/:id", requireRole("admin"), getStudent);
router.post("/", requireRole("admin"), upload.single("foto"), createStudent);
router.put("/:id", requireRole("admin"), upload.single("foto"), updateStudent);
router.delete("/:id", requireRole("admin"), deleteStudent);

module.exports = router;
