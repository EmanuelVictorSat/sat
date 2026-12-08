export const onlyDigits = (value: string) => value.replace(/\D/g, "");

// 00000000000 -> 000.000.000-00 (enquanto digita)
export function maskCpf(value: string) {
	const d = onlyDigits(value).slice(0, 11);
	const parts = [d.slice(0, 3), d.slice(3, 6), d.slice(6, 9), d.slice(9, 11)];

	let out = parts[0];
	if (parts[1]) out += `.${parts[1]}`;
	if (parts[2]) out += `.${parts[2]}`;
	if (parts[3]) out += `-${parts[3]}`;
	return out;
}

// 83999990001 -> (83) 99999-0001 (aceita também 10 dígitos)
export function maskPhone(value: string) {
	const d = onlyDigits(value).slice(0, 11);
	if (d.length <= 2) return d;

	const ddd = d.slice(0, 2);
	const rest = d.slice(2);
	const split = rest.length > 8 ? 5 : 4;
	const head = rest.slice(0, split);
	const tail = rest.slice(split);

	return tail ? `(${ddd}) ${head}-${tail}` : `(${ddd}) ${head}`;
}
