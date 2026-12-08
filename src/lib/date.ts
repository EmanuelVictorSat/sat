// Interpreta "AAAA-MM-DD" e rejeita datas que não existem (ex.: 2026-02-30).
export function parseIsoDate(value: string) {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
	if (!match) return null;

	const year = Number(match[1]);
	const month = Number(match[2]);
	const day = Number(match[3]);
	const date = new Date(year, month - 1, day);

	const isReal =
		date.getFullYear() === year &&
		date.getMonth() === month - 1 &&
		date.getDate() === day;

	return isReal ? { year, month, day } : null;
}

// Idade completa em anos; negativa se a data estiver no futuro.
export function calculateAge(
	birth: { year: number; month: number; day: number },
	today = new Date(),
) {
	let age = today.getFullYear() - birth.year;
	const beforeBirthday =
		today.getMonth() + 1 < birth.month ||
		(today.getMonth() + 1 === birth.month && today.getDate() < birth.day);

	if (beforeBirthday) age--;
	return age;
}
