import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import type { Config } from "./config.js";
import type { Container } from "./container.js";
import { ROUTES } from "./shared/constants/routes.js";

export function createApp(config: Config, container: Container) {
	const app = express();

	app.use(cors({ origin: config.corsOrigin, credentials: true }));
	app.use(express.json());
	app.use(cookieParser());

	app.use(ROUTES.POSTS, container.postRouter);
	app.use(ROUTES.CATEGORIES, container.categoryRouter);
	app.use(ROUTES.AUTH, container.authRouter);

	return app;
}
