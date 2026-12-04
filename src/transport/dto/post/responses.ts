import type { AuthUserResponse } from "../auth/responses.js";
import type { CategoryResponse } from "../category/responses.js";

export interface PostResponse {
	id: number;
	title: string;
	content: string;
	author: AuthUserResponse | null;
	category: CategoryResponse;
}
