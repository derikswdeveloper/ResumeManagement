import React, { useState, useEffect } from "react";
import { Form, Button, Table, Spinner, Alert } from "react-bootstrap";
import axios from "axios";

const DesignationForm = () => {
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [form, setForm] = useState({
    Rid: "",
    Department: "",
    Category: "",
    SubCategory: "",
    Designation: "",
    Reqied: 0,
    Report_Type: "",
    Division: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // Fetch dropdown options
  useEffect(() => {
    axios.get("/api/departments")
      .then(res => setDepartments(res.data.data))
      .catch(err => console.error(err));
  }, []);

  // Handle form change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post("/api/designation", form);
      setMessage("Designation inserted successfully!");
      setForm({ Rid: "", Department: "", Category: "", SubCategory: "", Designation: "", Reqied: 0, Report_Type: "", Division: "" });
    } catch (err) {
      setMessage(err.response?.data?.message || "Error inserting designation");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-4">
      <h3 className="mb-3">Designation Plan</h3>

      {message && <Alert variant="info">{message}</Alert>}

      <Form onSubmit={handleSubmit} className="border p-3 rounded shadow-sm bg-light">
        <Form.Group className="mb-2">
          <Form.Label>Rid</Form.Label>
          <Form.Control type="number" name="Rid" value={form.Rid} onChange={handleChange} required />
        </Form.Group>

        <Form.Group className="mb-2">
          <Form.Label>Department</Form.Label>
          <Form.Select name="Department" value={form.Department} onChange={handleChange} required>
            <option value="">Select Department</option>
            {departments.map((d, i) => (
              <option key={i} value={d.DepartmentID}>{d.DepartmentID}</option>
            ))}
          </Form.Select>
        </Form.Group>

        <Form.Group className="mb-2">
          <Form.Label>Designation</Form.Label>
          <Form.Control type="text" name="Designation" value={form.Designation} onChange={handleChange} required />
        </Form.Group>

        <Form.Group className="mb-2">
          <Form.Label>Category</Form.Label>
          <Form.Control type="text" name="Category" value={form.Category} onChange={handleChange} />
        </Form.Group>

        <Form.Group className="mb-2">
          <Form.Label>SubCategory</Form.Label>
          <Form.Control type="text" name="SubCategory" value={form.SubCategory} onChange={handleChange} />
        </Form.Group>

        <Form.Group className="mb-2">
          <Form.Label>Reqied</Form.Label>
          <Form.Control type="number" name="Reqied" value={form.Reqied} onChange={handleChange} />
        </Form.Group>

        <Form.Group className="mb-2">
          <Form.Label>Report Type</Form.Label>
          <Form.Control type="text" name="Report_Type" value={form.Report_Type} onChange={handleChange} />
        </Form.Group>

        <Form.Group className="mb-2">
          <Form.Label>Division</Form.Label>
          <Form.Control type="text" name="Division" value={form.Division} onChange={handleChange} />
        </Form.Group>

        <Button variant="primary" type="submit" disabled={loading}>
          {loading ? <Spinner animation="border" size="sm" /> : "Submit"}
        </Button>
      </Form>
    </div>
  );
};

export default DesignationForm;
