
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div>
      <h1>Особистий кабінет</h1>
      <p>Вітаємо! Ви успішно увійшли в систему.</p>

      <button onClick={handleLogout}>
        Вийти з акаунта
      </button>
    </div>
  );
}

export default Dashboard;
