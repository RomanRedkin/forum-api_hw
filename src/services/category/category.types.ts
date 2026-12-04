import type { Category } from "../../domain/category/entity.js";
import type { NewCategory } from "../../domain/category/repository.js";

export interface CategoryService {
	getCategories(): Promise<Category[]>;
	getCategoryById(id: number): Promise<Category | null>;
	createCategory(category: NewCategory): Promise<Category>;
}
