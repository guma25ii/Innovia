import { useState } from "react";
import { apiLoggin } from "../ts/apiCalls/User.tsx";

function RegisteringPage() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [username, setUserName] = useState("");

	function funcLoggin(email: string, userName: string, password: string) {
		apiLoggin(email, userName, password);
	};

	return (
		<main>
			<h1>Registering</h1>
			<input
				value={email}
				placeholder="Email"
				onChange={(event) => setEmail(event.target.value)}
			>
			</input>
			<input
				value={username}
				placeholder="Username"
				onChange={(event) => setUserName(event.target.value)}
			>
			</input>
			<input
				value={password}
				placeholder="Password"
				onChange={(event) => setPassword(event.target.value)}
			>
			</input>
			<button
				onClick={() => { funcLoggin }}
			/>
			Register
		</main >
	)
}

export default RegisteringPage
