import type { PostRepository } from "../../domain/post/repository.js";
import type { PostService } from "./post.types.js";

export function createPostService(repository: PostRepository): PostService {
	return {
		getPosts(filter) {
			return repository.getAll(filter);
		},

		getPostById(id) {
			return repository.getById(id);
		},

		getPostsByAuthor(authorId) {
			return repository.getByAuthorId(authorId);
		},

		createPost(post) {
			return repository.create(post);
		},
	};
}
