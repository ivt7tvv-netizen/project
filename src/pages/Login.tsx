
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../api/auth";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      await login({ email, password });
      navigate("/dashboard");
    } catch {
      setError("Не вдалося увійти. Перевірте дані.");
    }
  };

  return (
    <div>
      <h1>Вхід до системи</h1>

      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Електронна пошта"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <br /><br />

        <input
          type="password"
          placeholder="Пароль"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <br /><br />

        <button type="submit">Увійти</button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <p>
        Ще не маєте акаунта? <Link to="/register">Зареєструватися</Link>
      </p>
    </div>
  );
}

export default Login;
