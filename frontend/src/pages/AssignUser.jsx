import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import Navbar from "../components/Navbar";
import API from "../services/api";

function AssignUser() {
  const { id } = useParams();

  const [users, setUsers] = useState([]);

  const [userId, setUserId] = useState("");

  const loadUsers = async () => {
    const res = await API.get("/users");

    setUsers(res.data.users);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const assignUser = async () => {
    try {
      await API.post(`/tasks/${id}/assign`, {
        userId,
      });

      alert("User Assigned");
    } catch (error) {
      alert(error.response?.data?.message);
    }
  };

  return (
    <>
      <Navbar />

      <div className="container mt-4">
        <h2>Assign User</h2>

        <select
          className="form-select"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
        >
          <option value="">Select User</option>

          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
        </select>

        <button className="btn btn-primary mt-3" onClick={assignUser}>
          Assign User
        </button>
      </div>
    </>
  );
}

export default AssignUser;
