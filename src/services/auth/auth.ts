import type { AuthService, AuthServiceDeps } from "./auth.types.js";

export function createAuthService({
	users,
	sessions,
	passwords,
	tokens,
	refreshTtlMs,
}: AuthServiceDeps): AuthService {
	const refreshExpiresAt = () => new Date(Date.now() + refreshTtlMs);

	return {
		async register(input) {
			const email = input.email.trim().toLowerCase();
			const passwordHash = await passwords.hash(input.password);
			const user = await users.create({ email, passwordHash });
			return { id: user.id, email: user.email };
		},

		async login(input) {
			const email = input.email.trim().toLowerCase();
			const user = await users.getByEmail(email);
			if (
				!user ||
				!(await passwords.verify(user.passwordHash, input.password))
			) {
				throw new Error("INVALID_CREDENTIALS");
			}

			const refreshToken = tokens.signRefresh(user.id);
			await sessions.create({
				userId: user.id,
				tokenHash: tokens.hash(refreshToken),
				expiresAt: refreshExpiresAt(),
			});

			return {
				user: { id: user.id, email: user.email },
				accessToken: tokens.signAccess(user.id),
				refreshToken,
			};
		},

		async refresh(refreshToken) {
			const userId = tokens.verifyRefresh(refreshToken);
			const refreshHash = tokens.hash(refreshToken);
			const session = await sessions.getByHash(refreshHash);
			if (!session || session.userId !== userId) {
				throw new Error("INVALID_REFRESH_TOKEN");
			}

			const isExpired = session.expiresAt.getTime() <= Date.now();
			if (isExpired) throw new Error("INVALID_REFRESH_TOKEN");

			const user = await users.getById(userId);
			if (!user) throw new Error("INVALID_REFRESH_TOKEN");

			const newRefreshToken = tokens.signRefresh(user.id);
			const rotated = await sessions.rotate({
				oldHash: refreshHash,
				newHash: tokens.hash(newRefreshToken),
				expiresAt: refreshExpiresAt(),
			});
			if (!rotated) throw new Error("INVALID_REFRESH_TOKEN");

			return {
				accessToken: tokens.signAccess(user.id),
				refreshToken: newRefreshToken,
			};
		},

		async me(userId) {
			const user = await users.getById(userId);
			if (!user) throw new Error("USER_NOT_FOUND");
			return { id: user.id, email: user.email };
		},

		async logout(refreshToken) {
			if (!refreshToken) return;
			await sessions.deleteByHash(tokens.hash(refreshToken));
		},
	};
}
