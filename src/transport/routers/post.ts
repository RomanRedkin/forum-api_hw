import { type RequestHandler, Router } from "express";
import type { PostHandlers } from "../handlers/post.js";

export function createPostRouter(
	handlers: PostHandlers,
	requireAuth: RequestHandler,
) {
	const router = Router();
	router.get("/", handlers.getPostsHandler);
	router.get("/my", requireAuth, handlers.getMyPostsHandler);
	router.get("/:id", handlers.getPostByIdHandler);
	router.post("/", handlers.createPostHandler);
	return router;
}
