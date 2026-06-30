import { Link, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");

    navigate("/");
  };

  return (
    <nav className="navbar navbar-dark bg-dark">
      <div className="container">
        <Link className="navbar-brand" to="/dashboard">
          Task Manager
        </Link>

        <div>
          <Link className="btn btn-primary me-2" to="/create-task">
            Create Task
          </Link>

          <Link className="btn btn-warning me-2" to="/activity">
            Activity Logs
          </Link>

          <button className="btn btn-danger" onClick={logout}>
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
