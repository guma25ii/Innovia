import axios from "axios";

export async function apiLoggin(email: string, userName: string, password: string) {
	const response = await axios.post("http://localhostxx/api/users", {
		email: email,
		userName: userName,
		password: password
	});

	console.log(response.data);

	return response.data;
}

export async function apiRegister(userName: string, password: string) {
	const response = await axios.get("https:localhostxx/api/users/login", {
		params: {
			userName: userName,
			password: password
		}
	});

	console.log(response.data);

	return response.data;
}
