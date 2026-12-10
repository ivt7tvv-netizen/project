
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../api/auth";

function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      await register({ name, email, password });
      setMessage("Реєстрація успішна! Перенаправлення на вхід...");

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch {
      setError("Не вдалося зареєструватися. Перевірте дані.");
    }
  };

  return (
    <div>
      <h1>Реєстрація</h1>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Ім'я"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <br /><br />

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
          minLength={6}
        />
        <br /><br />

        <button type="submit">Зареєструватися</button>
      </form>

      {message && <p style={{ color: "green" }}>{message}</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <p>
        Уже маєте акаунт? <Link to="/login">Увійти</Link>
      </p>
    </div>
  );
}

export default Register;
