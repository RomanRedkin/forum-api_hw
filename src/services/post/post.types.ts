import type { PostWithRelations } from "../../domain/post/entity.js";
import type { NewPost, PostFilter } from "../../domain/post/repository.js";

export interface PostService {
	getPosts(filter?: PostFilter): Promise<PostWithRelations[]>;
	getPostById(id: number): Promise<PostWithRelations | null>;
	getPostsByAuthor(authorId: number): Promise<PostWithRelations[]>;
	createPost(post: NewPost): Promise<PostWithRelations>;
}
