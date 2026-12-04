import type { User } from "./entity.js";

export type NewUser = Omit<User, "id">;

export interface UserRepository {
	getById(id: number): Promise<User | null>;
	getByEmail(email: string): Promise<User | null>;
	create(data: NewUser): Promise<User>;
}
