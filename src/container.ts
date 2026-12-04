import type { Config } from "./config.js";
import { createPasswordHasher } from "./lib/password.js";
import { createTokenService } from "./lib/tokens.js";
import { createDb } from "./prisma/db.js";
import { createCategoryRepository } from "./repositories/category.js";
import { createPostRepository } from "./repositories/post.js";
import { createRefreshSessionRepository } from "./repositories/refresh-session.js";
import { createUserRepository } from "./repositories/user.js";
import { createAuthService } from "./services/auth/auth.js";
import { createCategoryService } from "./services/category/category.js";
import { createPostService } from "./services/post/post.js";
import { createAuthHandlers } from "./transport/handlers/auth.js";
import { createCategoryHandlers } from "./transport/handlers/category.js";
import { createPostHandlers } from "./transport/handlers/post.js";
import { createRequireAuth } from "./transport/middlewares/require-auth.js";
import { createAuthRouter } from "./transport/routers/auth.js";
import { createCategoryRouter } from "./transport/routers/category.js";
import { createPostRouter } from "./transport/routers/post.js";

export function createContainer(config: Config) {
	const db = createDb(config.databaseUrl);
	const tokens = createTokenService(config.jwt);
	const requireAuth = createRequireAuth(tokens);

	const postService = createPostService(createPostRepository(db));
	const categoryService = createCategoryService(createCategoryRepository(db));
	const authService = createAuthService({
		users: createUserRepository(db),
		sessions: createRefreshSessionRepository(db),
		passwords: createPasswordHasher(config.passwordPepper),
		tokens,
		refreshTtlMs: config.jwt.refreshTtlMs,
	});

	return {
		postRouter: createPostRouter(createPostHandlers(postService), requireAuth),
		categoryRouter: createCategoryRouter(
			createCategoryHandlers(categoryService),
		),
		authRouter: createAuthRouter(createAuthHandlers(authService), requireAuth),
	};
}

export type Container = ReturnType<typeof createContainer>;
