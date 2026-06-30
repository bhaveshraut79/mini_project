import { useState } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "../components/Navbar";
import API from "../services/api";

function CreateTask() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");

  const [description, setDescription] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await API.post("/tasks", {
        title,
        description,
      });

      alert("Task Created Successfully");

      navigate("/dashboard");
    } catch (error) {
      alert(error.response?.data?.message || "Error Creating Task");
    }
  };

  return (
    <>
      <Navbar />

      <div className="container mt-4">
        <h2>Create Task</h2>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            className="form-control mb-3"
            placeholder="Task Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <textarea
            className="form-control mb-3"
            rows="4"
            placeholder="Task Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <button className="btn btn-success">Create Task</button>
        </form>
      </div>
    </>
  );
}

export default CreateTask;
