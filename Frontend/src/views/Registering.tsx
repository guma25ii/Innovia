import { useState } from "react";
import { apiLoggin } from "../ts/apiCalls/User.tsx";
import "./CSS/LoginPage.css";
import { Link } from "react-router-dom";

function RegisteringPage() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [username, setUserName] = useState("");

	function funcLoggin(email: string, userName: string, password: string) {
		apiLoggin(email, userName, password);
	};

return (
    <main className="loginPage">
        <section className="loginCard">
				<div className="loginBrand">
					<span className="loginBrandMark" aria-hidden="true">I</span>
					<div>
						<p className="loginEyebrow">INNOVIA</p>
						<h1 id="login-title">Register</h1>
						<p>Create your account to get started.</p>
					</div>
				</div>
            <div className="loginField">
                <label htmlFor="email">Email</label>
                <input
                    id="email"
                    value={email}
                    placeholder="Email"
                    onChange={(event) => setEmail(event.target.value)}
                />
            </div>
            <div className="loginField">
                <label htmlFor="username">Username</label>
                <input
                    id="username"
                    value={username}
                    placeholder="Username"
                    onChange={(event) => setUserName(event.target.value)}
                />
            </div>
            <div className="loginField">
                <label htmlFor="password">Password</label>
                <input
                    id="password"
                    type="password"
                    value={password}
                    placeholder="Password"
                    onChange={(event) => setPassword(event.target.value)}
                />
            </div>
			<div className="actionBtns">
            <button className="loginButton" onClick={() => { funcLoggin }}>Register</button>
			<Link to="/login" className="backBtn">Back</Link>
			</div>
        </section>
    </main>
)
}

export default RegisteringPage
