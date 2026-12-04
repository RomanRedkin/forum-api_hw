import { isStructuredError } from "@prisma/orm-postgres/utils/structured-error";
import type { PostRepository } from "../domain/post/repository.js";
import type { Database } from "../prisma/db.js";

export function createPostRepository(database: Database): PostRepository {
	const postsWithRelations = () =>
		database.orm.public.Post.include("category").include("author", (author) =>
			author.select("id", "email"),
		);

	return {
		async getAll({ categoryName, take, categoryId } = {}) {
			if (categoryName !== undefined) {
				const category = await database.orm.public.Category.where({
					name: categoryName,
				}).first();
				if (!category) return [];
				categoryId = category.id;
			}

			const filter = categoryId !== undefined ? { categoryId } : {};
			const query = postsWithRelations()
				.where(filter)
				.orderBy((post) => post.id.asc());

			return take !== undefined ? query.limit(take).all() : query.all();
		},

		async getById(id) {
			return postsWithRelations().where({ id }).first();
		},

		async getByAuthorId(authorId) {
			return postsWithRelations()
				.where({ authorId })
				.orderBy((post) => post.id.asc())
				.all();
		},

		async create(data) {
			try {
				return await postsWithRelations().create({
					title: data.title,
					content: data.content,
					category: (category) => category.connect({ id: data.categoryId }),
					author: (author) => author.connect({ id: data.authorId }),
				});
			} catch (error) {
				if (
					isStructuredError(error) &&
					error.code === "ORM.RELATION_ROW_MISSING"
				) {
					if (error.message.includes('"author"')) {
						throw new Error("AUTHOR_NOT_FOUND");
					}
					throw new Error("CATEGORY_NOT_FOUND");
				}
				throw error;
			}
		},
	};
}
