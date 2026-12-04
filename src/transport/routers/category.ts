import { Router } from "express";
import type { CategoryHandlers } from "../handlers/category.js";

export function createCategoryRouter(handlers: CategoryHandlers) {
	const router = Router();
	router.get("/", handlers.getCategoriesHandler);
	router.get("/:id", handlers.getCategoryByIdHandler);
	router.post("/", handlers.createCategoryHandler);
	return router;
}
