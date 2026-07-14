// Backend /server.js

require('dotenv').config();
const express = require('express');
const cors = require('cors'); 
const cookieParser = require('cookie-parser');
const sequelize = require('./config/db');
const path = require('path');




const loginRoutes = require('./routes/loginRoutes.js');
const resetPasswordRoutes = require('./routes/resetpasswordRoutes.js');
const reportRoutes = require('./routes/reportRoutes.js');
const brandRoutes = require('./routes/brandRoutes.js');
const designationRoutes = require('./routes/designationRoutes.js'); 
const divisionRoutes = require('./routes/divisionRoutes.js');
const bussinessunitRoutes = require('./routes/bussinessunitRoutes.js');
const BD_SummaryRoutes = require('./routes/BD_SummaryRoutes.js');
const reportassignRoutes = require('./routes/reportassignRoutes.js');
const permissions = require ('./routes/permissionsRoutes.js');
const dist_wiseRoutes = require('./routes/dist_wiseRoutes.js');
const employeeReportController = require('./routes/employeeReportRoutes.js')
//  Recruitment Routes
const Interview_Plan = require('./routes/ResumeManagement/Interview_Plan.js');
const Import_Candidate = require('./routes/ResumeManagement/Import_Candidate.js');
const Interview_Level = require('./routes/ResumeManagement/Interview_Level_Master.js');
const ReasonMaster = require('./routes/ResumeManagement/Reason_master.js');
const CandidateReg_form = require('./routes/ResumeManagement/CandidateReg_form.js');
const InterviewSchedule = require('./routes/ResumeManagement/InterviewSchedule.js');
const Interview_Locations = require('./routes/ResumeManagement/Interview_Locations.js');
const designation = require('./routes/ResumeManagement/designation.js');

const candidateReports = require('./routes/ResumeManagement/summary/candidateRoutes.js');
const enrollment = require('./routes/ResumeManagement/enrollment_Routes.js');

const rolemasterRoutes = require('./routes/ResumeManagement/summary/rolemasterRoutes.js');
const whatsappConfig = require('./routes/ResumeManagement/summary/whatsappConfigRoutes.js');
const reportassignbyRoutes = require('./routes/ResumeManagement/summary/ReportAssignRoutes.js');

const updateInterviewStatus = require("./jobs/interviewExpiryJob.js");
const WalkinReg = require("./routes/ResumeManagement/WalkinRegistration/walkinRoutes.js");

const Enrollment = require("./routes/ResumeManagement/EnrollmentRoutes/Enrollmentroutes.js");

// const dummyRoutes = require('./routes/ResumeManagement/EnrollmentRoutes/candidateRoutes.js');


const {startWhatsAppScheduler} = require("./controllers/ResumeManagement/summary/whatsappConfigController.js");




const app = express();
const PORT = process.env.PORT || 3005;

app.use(cors());
app.use(express.json());
app.use(cookieParser());
// app.get('/', (req, res) => { res.send('API Server is running!');});


// ✅ Configure CORS for production
app.use(cors({
  origin: [
    "http://localhost:3005", 
    "http://192.168.75.75:3005",
    "http://empmanagement.derikgroup.org",
    "https://empmanagement.derikgroup.org",
    "http://localhost:5173" ,
    "http://192.168.75.75:5173"// Vite default dev server
  ],
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  credentials: true,
  allowedHeaders: ["Content-Type", "Authorization"]
}));





// Routes
app.use('/api/auth', loginRoutes);
app.use('/api/reset',resetPasswordRoutes);  
app.use('/api/reports', reportRoutes); 
app.use('/api/brand', brandRoutes); 
app.use('/api/design', designationRoutes);
app.use('/api/div', divisionRoutes);
app.use('/api/bunit', bussinessunitRoutes);  
app.use('/api/BDsummary', BD_SummaryRoutes); 
app.use('/api/reportassign', reportassignRoutes);  
app.use('/api/permissions', permissions); 
app.use('/api/distwise', dist_wiseRoutes);
app.use('/api/employeeReport',employeeReportController);
// Recruitment Routes
app.use('/api/interview_plan', Interview_Plan);
app.use('/api/import_candidate', Import_Candidate);
app.use('/api/interview_level', Interview_Level);
app.use('/api/reason_master', ReasonMaster);
app.use('/api/candidate_registration', CandidateReg_form);  
app.use('/api/interview_schedule', InterviewSchedule);
app.use('/api/interview_locations', Interview_Locations);

app.use('/api/designation', designation);


app.use('/api/candidate-reports', candidateReports);
app.use('/api/enrollment', enrollment);
app.use('/api/rolemaster', rolemasterRoutes);
app.use('/api/whatsapp-config', whatsappConfig);
app.use('/api/reportassignby', reportassignbyRoutes);
app.use('/api/WalkinReg', WalkinReg);
app.use('/api/Enrollment', Enrollment);

app.use("/uploads", express.static("uploads"));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

updateInterviewStatus();
startWhatsAppScheduler();


// ✅ Serve React frontend (from frontend/DigitalEnquiries/dist)
const frontendPath = path.join(__dirname, '../frontend/dist');
//const frontendPath = path.join(__dirname, 'dist');
app.use(express.static(frontendPath));
// 🔹 Catch-all for React routing (only for non-API routes)
app.get(/^(?!\/api).*/, (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// Test DB connection
sequelize.authenticate()
  .then(() => console.log('Database connected...'))
  .catch(err => console.log('Error: ' + err));


// Start the server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on :${PORT}`);
});

  