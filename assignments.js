import express from "express";

import {
  list,
  get,
  validate,
  create,
  update,
  remove
} from "../controllers/assignmentController.js";

const router = express.Router();

router.get("/", async (req, res) => {
  res.status(200).json(await list());
});

router.get("/:id", async (req, res) => {
  const assignment = await get(req.params.id);

  if (!assignment) {
    return res.status(404).json({ error: "Assignment not found" });
  }

  res.status(200).json(assignment);
});

router.post("/", async (req, res) => {
  if (validate(req.body).length > 0) {
    return res.status(400).json({
      error: "Valid assignment name and due date are required"
    });
  }

  res.status(201).json(await create(req.body));
});

router.put("/:id", async (req, res) => {
  if (validate(req.body).length > 0) {
    return res.status(400).json({
      error: "Valid assignment name and due date are required"
    });
  }

  const assignment = await update(req.params.id, req.body);

  if (!assignment) {
    return res.status(404).json({ error: "Assignment not found" });
  }

  res.status(200).json(assignment);
});

router.delete("/:id", async (req, res) => {
  if (!await remove(req.params.id)) {
    return res.status(404).json({ error: "Assignment not found" });
  }

  res.status(204).end();
});

export default router;