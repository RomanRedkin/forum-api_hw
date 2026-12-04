import type { RequestHandler } from "express";
import type { AuthService } from "../../services/auth/auth.types.js";
import {
	clearAuthCookies,
	readRefreshToken,
	setAuthCookies,
} from "../cookies/auth-cookies.js";
import type { AuthCredentialsRequest } from "../dto/auth/requests.js";
import type { AuthUserResponse } from "../dto/auth/responses.js";
import type {
	ErrorResponse,
	MessageResponse,
	NoParams,
} from "../dto/common.js";

export interface AuthHandlers {
	register: RequestHandler<
		NoParams,
		AuthUserResponse | ErrorResponse,
		AuthCredentialsRequest
	>;
	login: RequestHandler<
		NoParams,
		AuthUserResponse | ErrorResponse,
		AuthCredentialsRequest
	>;
	refresh: RequestHandler<NoParams, MessageResponse | ErrorResponse>;
	me: RequestHandler<NoParams, AuthUserResponse | ErrorResponse>;
	logout: RequestHandler<NoParams, MessageResponse | ErrorResponse>;
}

export function createAuthHandlers(service: AuthService): AuthHandlers {
	return {
		async register(req, res) {
			try {
				const { email, password } = req.body ?? {};
				if (
					typeof email !== "string" ||
					!email.includes("@") ||
					typeof password !== "string" ||
					password.length < 6
				) {
					res.status(422).json({ message: "Invalid email or password" });
					return;
				}

				const user = await service.register({ email, password });
				res.status(201).json(user);
			} catch (error) {
				if (
					error instanceof Error &&
					error.message === "EMAIL_ALREADY_EXISTS"
				) {
					res.status(409).json({ message: "Email already exists" });
					return;
				}
				console.error(error);
				res.status(500).json({ message: "Internal server error" });
			}
		},

		async login(req, res) {
			try {
				const { email, password } = req.body ?? {};
				if (typeof email !== "string" || typeof password !== "string") {
					res.status(422).json({ message: "Invalid email or password" });
					return;
				}

				const { user, accessToken, refreshToken } = await service.login({
					email,
					password,
				});
				setAuthCookies(res, { accessToken, refreshToken });
				res.status(200).json(user);
			} catch (error) {
				if (error instanceof Error && error.message === "INVALID_CREDENTIALS") {
					res.status(401).json({ message: "Invalid email or password" });
					return;
				}
				console.error(error);
				res.status(500).json({ message: "Internal server error" });
			}
		},

		async refresh(req, res) {
			const token = readRefreshToken(req);
			if (!token) {
				res.status(401).json({ message: "Unauthorized" });
				return;
			}
			try {
				const tokens = await service.refresh(token);
				setAuthCookies(res, tokens);
				res.status(200).json({ message: "Tokens updated" });
			} catch (error) {
				if (
					error instanceof Error &&
					error.message === "INVALID_REFRESH_TOKEN"
				) {
					res.status(401).json({ message: "Unauthorized" });
					return;
				}
				console.error(error);
				res.status(500).json({ message: "Internal server error" });
			}
		},

		async me(_req, res) {
			try {
				const userId = res.locals.userId;
				if (userId === undefined) {
					res.status(401).json({ message: "Unauthorized" });
					return;
				}
				const user = await service.me(userId);
				res.status(200).json(user);
			} catch (error) {
				if (error instanceof Error && error.message === "USER_NOT_FOUND") {
					res.status(401).json({ message: "Unauthorized" });
					return;
				}
				console.error(error);
				res.status(500).json({ message: "Internal server error" });
			}
		},

		async logout(req, res) {
			try {
				await service.logout(readRefreshToken(req));
				clearAuthCookies(res);
				res.status(200).json({ message: "Logged out" });
			} catch (error) {
				console.error(error);
				res.status(500).json({ message: "Internal server error" });
			}
		},
	};
}
