const router = require("express").Router();
const { list, get } = require("../controllers/courseController");
const { authenticate } = require("../middleware/auth");

router.use(authenticate);

router.get("/", list);
router.get("/:id", get);

module.exports = router;
