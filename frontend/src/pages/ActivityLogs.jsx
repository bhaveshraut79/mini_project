import { useEffect, useState } from "react";

import Navbar from "../components/Navbar";
import API from "../services/api";

function ActivityLogs() {
  const [logs, setLogs] = useState([]);

  const loadLogs = async () => {
    try {
      const res = await API.get("/activity");

      setLogs(res.data.logs);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  return (
    <>
      <Navbar />

      <div className="container mt-4">
        <h2>Activity Logs</h2>

        <table className="table">
          <thead>
            <tr>
              <th>User</th>
              <th>Action</th>
              <th>Date</th>
            </tr>
          </thead>

          <tbody>
            {logs.map((log) => (
              <tr key={log.id}>
                <td>{log.name}</td>

                <td>{log.action}</td>

                <td>{new Date(log.created_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default ActivityLogs;
