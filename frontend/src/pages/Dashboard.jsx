import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/Navbar";
import API from "../services/api";

function Dashboard() {
  const [tasks, setTasks] = useState([]);

  const loadTasks = async () => {
    try {
      const res = await API.get("/tasks");

      setTasks(res.data.tasks);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const deleteTask = async (id) => {
    const confirmDelete = window.confirm("Delete this task?");

    if (!confirmDelete) return;

    try {
      await API.delete(`/tasks/${id}`);

      alert("Task Deleted");

      loadTasks();
    } catch (error) {
      alert(error.response?.data?.message);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const task = tasks.find((t) => t.id === id);

      await API.put(`/tasks/${id}`, {
        title: task.title,
        description: task.description,
        status,
      });

      loadTasks();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <>
      <Navbar />

      <div className="container mt-4">
        <h2>My Tasks</h2>

        <table className="table table-bordered">
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Description</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {tasks.map((task) => (
              <tr key={task.id}>
                <td>{task.id}</td>

                <td>{task.title}</td>

                <td>{task.description}</td>

                <td>
                  <select
                    className="form-select"
                    value={task.status}
                    onChange={(e) => updateStatus(task.id, e.target.value)}
                  >
                    <option>Pending</option>

                    <option>In Progress</option>

                    <option>Completed</option>
                  </select>
                </td>

                <td>
                  <Link
                    className="btn btn-success me-2"
                    to={`/assign/${task.id}`}
                  >
                    Assign
                  </Link>

                  <button
                    className="btn btn-danger"
                    onClick={() => deleteTask(task.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default Dashboard;
