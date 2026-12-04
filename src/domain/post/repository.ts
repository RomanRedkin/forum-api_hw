import type { Post, PostWithRelations } from "./entity.js";

export type NewPost = Omit<Post, "id">;

export interface PostFilter {
	categoryName?: string | undefined;
	take?: number | undefined;
	categoryId?: number | undefined;
}

export interface PostRepository {
	getAll(filter?: PostFilter): Promise<PostWithRelations[]>;
	getById(id: number): Promise<PostWithRelations | null>;
	getByAuthorId(authorId: number): Promise<PostWithRelations[]>;
	create(data: NewPost): Promise<PostWithRelations>;
}
