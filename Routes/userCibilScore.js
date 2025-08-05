import express from "express";
import { addCibilScore, updateCibilScore, getCibilScore } from "../Controller/userCibilScore.js";

const router = express.Router();

router.post("/cibil-score-add", addCibilScore);
router.put("/cibil-score-update", updateCibilScore);
router.get("/cibil-score-get/:userId", getCibilScore);

export default router;
