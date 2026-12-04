import type { CategoryRepository } from "../../domain/category/repository.js";
import type { CategoryService } from "./category.types.js";

export function createCategoryService(
	repository: CategoryRepository,
): CategoryService {
	return {
		getCategories() {
			return repository.getAll();
		},

		getCategoryById(id) {
			return repository.getById(id);
		},

		createCategory(category) {
			return repository.create(category);
		},
	};
}
