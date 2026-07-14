// src/pages/ReportManagementPage.jsx

import React, { useState, useEffect } from 'react';
import { Card, Form, Button, Container, Row, Col, Spinner, ListGroup } from 'react-bootstrap';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';
  import { Pencil, Trash2 } from 'lucide-react';
import { jwtDecode } from 'jwt-decode';

const createApiClient = () => {
  const token = localStorage.getItem('authToken');
  return axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: { Authorization: `Bearer ${token}` }
  });
};

const ReportManagementPage = () => {
  // --- Form State ---
  const [reportName, setReportName] = useState('');
  const [rid, setRid] = useState('');

  // --- UI Control State ---
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [editingReportId, setEditingReportId] = useState(null);

  // --- Data State ---
  const [reports, setReports] = useState([]);

  // --- Header State ---
  const [currentTime, setCurrentTime] = useState(new Date());
  const [userInfo, setUserInfo] = useState({ empId: 'N/A', username: 'User' });

  // Effect for the live clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch reports and user info on component mount
  const fetchReports = async () => {
    try {
      const apiClient = createApiClient();
      const res = await apiClient.get('/reportassign/get-reports');
      if (res.data.success && Array.isArray(res.data.content)) {
        setReports(res.data.content);
      } else {
        setReports([]);
      }
    } catch (error) {
      console.error("Failed to fetch existing reports:", error);
      toast.error("Could not load existing reports list.");
      setReports([]);
    }
  };

  useEffect(() => {
    setIsLoading(true);
    // Decode user from token for the header
    const token = localStorage.getItem('authToken'); // Use the same token key as your sidebar
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setUserInfo({
          empId: decoded.empId || 'N/A',
          username: decoded.name || 'User'
        });
        console.log("Decoded JWT:", decoded);
      } catch (error) {
        console.error("Failed to decode JWT:", error);
        // State will keep its default values
      }
    }
    // Fetch the report data
    fetchReports().finally(() => setIsLoading(false));
  }, []);

  // Resets the form to its "Create" state
  const clearForm = () => {
    setReportName('');
    setRid('');
    setEditingReportId(null);
  };

  // Pre-fills the form when the user clicks an "Edit" button
  const handleEditClick = (report) => {
    setEditingReportId(report.ReportID);
    setReportName(report.ReportName);
    setRid(report.Rid || '');
  };

  // Handles the DELETE API call
  const handleDeleteClick = async (reportId, reportName) => {
    if (!window.confirm(`Are you sure you want to delete the report "${reportName}"? This will also remove any assigned permissions for it.`)) {
      return;
    }
    try {
      const apiClient = createApiClient();
      const res = await apiClient.delete(`/reportassign/delete-reports/${reportId}`);
      if (res.data.success) {
        toast.success("Report deleted successfully!");
        fetchReports(); // Refresh the list from the server
        clearForm();    // Clear form in case the deleted item was being edited
      } else {
        toast.error(res.data.message || "Failed to delete report.");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "An error occurred.");
    }
  };

  // Handles both CREATE (POST) and UPDATE (PUT)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reportName.trim() || !rid.toString().trim()) {
      toast.error("Report Name and Order ID are required.");
      return;
    }

    setIsSaving(true);
    const apiClient = createApiClient();
    const payload = {
      ReportName: reportName,
      Rid: rid,
    };

    try {
      let res;
      if (editingReportId) {
        // UPDATE existing report
        res = await apiClient.put(`/reportassign/update-reports/${editingReportId}`, payload);
      } else {
        // CREATE new report
        res = await apiClient.post('/reportassign/create-reports', payload);
      }

      if (res.data.success) {
        toast.success(editingReportId ? "Report updated successfully!" : "Report created successfully!");
        clearForm();
        fetchReports(); // Refresh the list
      } else {
        toast.error(res.data.message || "Failed to save report.");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "An error occurred.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Container fluid className="my-4 p-4">


      {/* <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="fw-bold mb-0" style={{ fontSize: "2rem" }}>Report Creation</h1>
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb mb-0">
              <li className="breadcrumb-item"><Link to="/main">Home</Link></li>
              <li className="breadcrumb-item active" aria-current="page">Report Creation</li>
            </ol>
          </nav>
        </div>
        <div className="text-muted fw-semibold text-end">
          <div>{currentTime.toLocaleString()}</div>
          <div>{userInfo.empId} - {userInfo.username}</div>
        </div>
      </div> */}


      <div className="sticky-page-header ">
        <div className="sticky-page-header-content">
          <div className="d-flex align-items-center justify-content-between gap-2">
            <h3 className="fw-bold mb-0">Report Creation</h3>
            <div className="text-muted fw-semibold text-end">
              <div>{currentTime.toLocaleString()}</div>
              <div>{userInfo.empId} - {userInfo.username}</div>

            </div>
          </div>

          <nav aria-label="breadcrumb" className="mt-2">
            <div className="d-flex justify-content-between align-items-center">
              <ol className="breadcrumb mb-0">
                <li className="breadcrumb-item"><Link to="/main">Home</Link></li>
                <li className="breadcrumb-item active" aria-current="page">
                  Report Creation
                </li>
              </ol>
            </div>
          </nav>
        </div>
      </div>




      {isLoading ? (
        <div className="text-center p-5"><Spinner animation="border" /></div>
      ) : (
        <Row className="g-4 mt-1">
          {/* Column 1: The Form */}
          <Col lg={7}>
            <Card className="shadow-sm h-100">
              <Card.Header as="h5">
                {editingReportId ? `Editing: ${reportName}` : 'Create New Report'}
              </Card.Header>
              <Card.Body>
                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-3" controlId="reportName">
                    <Form.Label>Report Name (Display Name)</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="e.g., reports"
                      value={reportName}
                      onChange={(e) => setReportName(e.target.value)}
                      required
                    />
                    <Form.Text className="text-muted">
                      Please enter a unique report name.
                    </Form.Text>
                  </Form.Group>

                  <Form.Group className="mb-4" controlId="rid">
                    <Form.Label>Display Order (Rid)</Form.Label>
                    <Form.Control
                      type="number"
                      placeholder="e.g., 10"
                      value={rid}
                      onChange={(e) => setRid(e.target.value)}
                      required
                    />
                    <Form.Text className="text-muted">
                      Controls the sort order (lower numbers appear first).
                    </Form.Text>
                  </Form.Group>

                  <div className="d-flex gap-2">
                    <Button variant="primary" type="submit" disabled={isSaving} className="flex-grow-1">
                      {isSaving
                        ? <><Spinner as="span" animation="border" size="sm" /> Saving...</>
                        : (editingReportId ? 'Update Report' : 'Create Report')
                      }
                    </Button>
                    {editingReportId && (
                      <Button variant="secondary" onClick={clearForm}>Cancel Edit</Button>
                    )}
                  </div>
                </Form>
              </Card.Body>
            </Card>
          </Col>

          {/* Column 2: The List of existing reports */}
          <Col lg={5}>
            <Card className="shadow-sm h-100">
              <Card.Header as="h5">Existing Reports</Card.Header>
              <Card.Body style={{ maxHeight: '55vh', overflowY: 'auto' }}>
                {reports.length > 0 ? (
                  <ListGroup variant="flush">
                    {reports.map((report) => (
                      <ListGroup.Item key={report.ReportID} className="d-flex justify-content-between align-items-center">
                        <div>
                          <div className="fw-bold">{report.ReportName}</div>
                          <small className="text-muted">Order: {report.Rid}</small>
                        </div>
                        <div className="d-flex gap-2">
                          <Button variant="outline-primary" size="sm" onClick={() => handleEditClick(report)} title="Edit">
                            <Pencil size={16} />
                          </Button>
                          <Button variant="outline-danger" size="sm" onClick={() => handleDeleteClick(report.ReportID, report.ReportName)} title="Delete">
                            <Trash2 size={16} />
                          </Button>
                        </div>
                      </ListGroup.Item>
                    ))}
                  </ListGroup>
                ) : (
                  <p className="text-muted p-3">No reports found.</p>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}
    </Container>
  );
};

export default ReportManagementPage;