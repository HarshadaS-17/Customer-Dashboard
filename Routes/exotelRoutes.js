import express from "express";
import { makeCall } from "../Controller/exotelController.js";

const router = express.Router();

router.post("/call", makeCall);

export default router;
