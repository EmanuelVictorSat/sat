// Persistência simulada no navegador (localStorage).
// Projeto acadêmico: não é autenticação real e não oferece segurança.
// Só deve ser chamada no cliente (handlers e effects).

const USERS = "sat:users";
const SESSION = "sat:session";

export type User = {
	id: string;
	nome: string;
	cpf: string;
	nascimento: string;
	email: string;
	telefone: string;
	renda: number;
	tipoRenda: string;
	password: string;
	createdAt: string;
};

export type NewUser = Omit<User, "id" | "createdAt">;

export type Session = {
	id: string;
	name: string;
	cpf: string;
};

function readUsers(): User[] {
	try {
		const value: unknown = JSON.parse(localStorage.getItem(USERS) ?? "[]");
		return Array.isArray(value) ? (value as User[]) : [];
	} catch {
		return [];
	}
}

function writeUsers(users: User[]) {
	localStorage.setItem(USERS, JSON.stringify(users));
}

export const normalizeCpf = (cpf: unknown) =>
	String(cpf ?? "").replace(/\D/g, "");

export const getUsers = () => readUsers();

export const findUserByCpf = (cpf: unknown) =>
	getUsers().find((user) => user.cpf === normalizeCpf(cpf)) ?? null;

export function createUser(data: NewUser): User {
	const users = getUsers();
	const cpf = normalizeCpf(data.cpf);

	if (users.some((user) => user.cpf === cpf)) {
		throw new Error("Já existe cadastro com este CPF.");
	}

	if (
		users.some((user) => user.email.toLowerCase() === data.email.toLowerCase())
	) {
		throw new Error("Este e-mail já está cadastrado.");
	}

	const user: User = {
		...data,
		cpf,
		id: crypto.randomUUID(),
		createdAt: new Date().toISOString(),
	};

	writeUsers([...users, user]);
	return user;
}

export function updateUser(
	id: string,
	changes: Partial<Omit<User, "id" | "cpf">>,
): User | null {
	const users = getUsers().map((user) =>
		user.id === id ? { ...user, ...changes, id, cpf: user.cpf } : user,
	);

	writeUsers(users);
	return users.find((user) => user.id === id) ?? null;
}

export function deleteUser(id: string) {
	writeUsers(getUsers().filter((user) => user.id !== id));

	if (getSession()?.id === id) logout();
}

export function login(cpf: string, password: string): Session | null {
	const user = findUserByCpf(cpf);

	if (!user || user.password !== password) return null;

	const session: Session = { id: user.id, name: user.nome, cpf: user.cpf };
	localStorage.setItem(SESSION, JSON.stringify(session));

	return session;
}

export function getSession(): Session | null {
	try {
		const raw = localStorage.getItem(SESSION);
		return raw ? (JSON.parse(raw) as Session) : null;
	} catch {
		return null;
	}
}

export function logout() {
	localStorage.removeItem(SESSION);
}
