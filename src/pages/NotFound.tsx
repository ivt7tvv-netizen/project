
import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div>
      <h1>404</h1>
      <h2>Сторінку не знайдено</h2>
      <p>На жаль, такої сторінки не існує.</p>

      <Link to="/login">Повернутися на головну</Link>
    </div>
  );
}

export default NotFound;
