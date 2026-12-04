export interface CreatePostRequest {
	title: string;
	content: string;
	authorId: number;
	categoryId: number;
}

export interface PostsQuery {
	category?: string;
	categoryId?: string;
	take?: string;
}
