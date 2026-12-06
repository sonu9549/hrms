import { useEffect, useState } from "react";

const API = "http://localhost:8000/api/v1";

export default function App() {
  const [employees, setEmployees] = useState([]);
  const [health, setHealth] = useState("checking...");
  const [error, setError] = useState(null);
  const [form, setForm] = useState({
    employee_code: "",
    first_name: "",
    last_name: "",
    work_email: "",
    date_of_joining: new Date().toISOString().slice(0, 10),
  });

  async function load() {
    try {
      const r = await fetch(API + "/employees");
      if (!r.ok) throw new Error("GET /employees -> " + r.status);
      setEmployees(await r.json());
    } catch (e) {
      setError(String(e));
    }
  }

  useEffect(() => {
    fetch("http://localhost:8000/health")
      .then((r) => r.json())
      .then((d) => setHealth(d.status))
      .catch(() => setHealth("unreachable"));
    load();
  }, []);

  async function onSubmit(e) {
    e.preventDefault();
    setError(null);
    const r = await fetch(API + "/employees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!r.ok) {
      setError("POST /employees -> " + r.status + " " + (await r.text()));
      return;
    }
    setForm({ ...form, employee_code: "", first_name: "", last_name: "", work_email: "" });
    load();
  }

  return (
    <div style={{ fontFamily: "sans-serif", padding: 24, maxWidth: 900, margin: "0 auto" }}>
      <h1>HRMS - v0 smoke test</h1>
      <p>Backend health: <b>{health}</b></p>
      {error && <p style={{ color: "red" }}>{error}</p>}

      <form onSubmit={onSubmit} style={{ display: "grid", gap: 8, marginBottom: 24 }}>
        <input placeholder="Code" value={form.employee_code}
          onChange={(e) => setForm({ ...form, employee_code: e.target.value })} required />
        <input placeholder="First name" value={form.first_name}
          onChange={(e) => setForm({ ...form, first_name: e.target.value })} required />
        <input placeholder="Last name" value={form.last_name}
          onChange={(e) => setForm({ ...form, last_name: e.target.value })} required />
        <input placeholder="Email" type="email" value={form.work_email}
          onChange={(e) => setForm({ ...form, work_email: e.target.value })} required />
        <input type="date" value={form.date_of_joining}
          onChange={(e) => setForm({ ...form, date_of_joining: e.target.value })} required />
        <button type="submit">Add employee</button>
      </form>

      <table border="1" cellPadding="6" style={{ borderCollapse: "collapse", width: "100%" }}>
        <thead>
          <tr><th>Code</th><th>Name</th><th>Email</th><th>Joined</th><th>Status</th></tr>
        </thead>
        <tbody>
          {employees.map((e) => (
            <tr key={e.id}>
              <td>{e.employee_code}</td>
              <td>{e.first_name} {e.last_name}</td>
              <td>{e.work_email}</td>
              <td>{e.date_of_joining}</td>
              <td>{e.employment_status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}