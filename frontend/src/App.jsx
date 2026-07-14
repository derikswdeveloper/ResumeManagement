// App.jsx
import { Routes, Route } from 'react-router-dom';

import LoginPage from './pages/loginPage/LoginPage.jsx';
import ResetPasswordPage from './pages/ResetPasswordPage/ResetPasswordPage.jsx'
import Layout from './componets/layout/Layout.jsx';
import Main from './pages/mainpage';
import PasswordExpired from './componets/PasswordExpired.jsx';
import DesignGroupPage from './pages/DesignationGroupPage.jsx';
import MultiBrandReportPage from './pages/Report_pages/Designationgroup_Reports/MultiBrandReportPage.jsx';
import MultiBrandDetailsReportPage from './pages/Report_pages/MultiBrandDetailsReportPage.jsx';
import SingleBrandReportPage from './pages/Report_pages/Designationgroup_Reports/SingleBrandReportPage.jsx';
import BusinessUnitReport from './pages/Report_pages/BussinessUnit_Reports/BusinessUnitReportPage.jsx';
import BusinessUnitexcessReport from './pages/Report_pages/BussinessUnit_Reports/BU_ExcessReport.jsx';
import BusinessUnitVacancyReport from './pages/Report_pages/BussinessUnit_Reports/BU_VancanyReport.jsx';
import BUVacancyDesigReport from './pages/Report_pages/BussinessUnit_Reports/BUVacancyDesigReport.jsx';
import BDSummaryReportPage from './pages/Report_pages/BD_summaryReport/BD_summaryReportpage.jsx';
import Multi_BDsummary from './pages/Report_pages/BD_summaryReport/multiBDsummaryReport.jsx';
import District from './pages/Report_pages/DistrictReports/district_summary.jsx';
import Assign from './pages/AssignReportsPage.jsx';
import CreateReportPage from './pages/CreateReportPage.jsx';
// import  from "./componets/.jsx";
import InterviewPlan from './pages/Recruitmentpages/Interview Plan.jsx';
import DesignationForm from './pages/DesignationCreationForm.jsx';
import CandidateList from './pages/Recruitmentpages/candidateList.jsx';
import CandidateImport from './pages/Recruitmentpages/CandidateImport.jsx';
import CandidateRegister from './pages/Recruitmentpages/CandidateRegisterForm.jsx';
import ImportedCandidate from './pages/Recruitmentpages/ImportCandidateList.jsx';
import MasterPage from './pages/Recruitmentpages/Masterpage.jsx';
import Waitinglist from './pages/Recruitmentpages/waitingList.jsx';
import SelectedCandidatePage from './pages/Recruitmentpages/SelectedCandidatePage.jsx';
import Non_selectedCandidate from './pages/Recruitmentpages/Non_selectedCandidate.jsx';
import NewjoiningReport from './pages/Report_pages/EmployeeReport/NewJoiningReport.jsx';
import LeftemployeeReport from './pages/Report_pages/EmployeeReport/LeftemployeeReport.jsx';
import CugReport from './pages/Report_pages/EmployeeReport/CugReport.jsx';
import Selectedappointed from './pages/Recruitmentpages/Selectedappointed.jsx';
import EmployeeForm from './pages/Recruitmentpages/Employee_forms/employeebasic.jsx';
import OfficialDetailsForm from './pages/Recruitmentpages/Employee_forms/Officialdetailsform.jsx';
import CaptureImage from './pages/Recruitmentpages/Captureimage.jsx';
import OnboardingPage from "./pages/AdminPages/OnboardingPage.jsx";
import Report from './pages/Recruitmentpages/Candidate_summary/Reports.jsx';
import InterviewSchedule from './pages/Recruitmentpages/InterveiwSchedule.jsx';
import Whatapptemplate from './pages/Recruitmentpages/Candidate_summary/WhatsAppTemplate.jsx';
import WalkinRegistration from './pages/Recruitmentpages/WalkinRegistration.jsx';
import Vancancy from './pages/Recruitmentpages/Candidate_summary/VacancyReport.jsx';
 

function App() {
        return (
               

                        <Routes>
                                {/* Login_pages */}
                                <Route path='/' element={<LoginPage />} />
                                <Route path="/reset-password" element={<ResetPasswordPage />} />
                                <Route path="/password-expired" element={<PasswordExpired />} />
                                {/* Register form*/}
                                {/* <Route path="/candidateRegister" element={<CandidateRegister />} /> */}
                                <Route path="/candidateRegister/:token" element={<CandidateRegister />} />

                                <Route path='/capture-image' element={<CaptureImage />}/>
                                <Route path='/whatsapp-template' element={<Layout><Whatapptemplate /></Layout>} />

                                {/* Dashboard */}
                                <Route path='/main' element={<Layout><Main /></Layout>} />

                                {/* Admin section */}
                                <Route path="/designGroup" element={<><Layout><DesignGroupPage /></Layout></>} />
                                <Route path='/reportAssign' element={<><Layout><Assign /></Layout></>} />
                                <Route path='/createReport' element={<><Layout><CreateReportPage /></Layout></>} />
                                {/* Recuriment section */}
                                <Route path='/Interviewplan' element={<Layout><InterviewPlan /></Layout>} />
                                <Route path='/masterPage' element={<><Layout><MasterPage /></Layout></>} />
                                <Route path='/candidateImport' element={<><Layout><CandidateImport /></Layout></>} />
                                <Route path='/candidateList' element={<><Layout><CandidateList /></Layout></>} />
                                <Route path="/importedCandidate" element={<><Layout><ImportedCandidate /></Layout></>} />
                                {/* Recuriment Report section */}
                                <Route path='/Interviewschedule' element={<><Layout><InterviewSchedule /></Layout></>} />                               
                                <Route path='/waitingList' element={<><Layout><Waitinglist /></Layout></>} />
                                <Route path='/selectedCandidate' element={<><Layout><SelectedCandidatePage /></Layout></>} />
                                <Route path='/nonSelectedCandidate' element={<><Layout><Non_selectedCandidate /></Layout></>} />
                                <Route path='/Selectedappointed' element={<><Layout><Selectedappointed /></Layout></>} />
                                <Route path='/candidateReport' element={<Layout><Report /></Layout>} />
                                <Route path='/WalkinRegistration' element={<Layout><WalkinRegistration /></Layout>} />
                                {/* Enrollment section */}
                                <Route path="/onboarding" element={<Layout><OnboardingPage /></Layout>} />
                                 {/* Employee Master Creation section */}
                                <Route path='/employeebasicform' element={<><Layout><EmployeeForm /></Layout></>} />
                                <Route path='/OfficialDetailsForm' element={<><Layout><OfficialDetailsForm /></Layout></>} />
                                {/* Designation group Reports */}
                                <Route path="/MultiBrandReport" element={<><Layout><MultiBrandReportPage /></Layout></>} />
                                <Route path="/singleDesignation" element={<><Layout><SingleBrandReportPage /></Layout></>} />
                                <Route path="/MultiBrandDetailsReport" element={<><Layout><MultiBrandDetailsReportPage /></Layout></>} />
                                {/* BusinessUnit Reports */}
                                <Route path='/BusinessUnitReport' element={<><Layout><BusinessUnitReport /></Layout></>} />
                                <Route path='/BusinessUnitexcessReport' element={<><Layout><BusinessUnitexcessReport /></Layout></>} />
                                <Route path='/BusinessUnitVacancyReport' element={<><Layout><BusinessUnitVacancyReport /></Layout></>} />
                                <Route path='/BUVacancyDesigReport' element={<><Layout><BUVacancyDesigReport /></Layout></>} />
                                {/* BD Summary Report */}
                                <Route path='/BDSummaryReport' element={<><Layout><BDSummaryReportPage /></Layout></>} />
                                <Route path='/multiBDSummaryReport' element={<><Layout><Multi_BDsummary /></Layout></>} />
                                {/* District Report */}
                                <Route path='/districtReport' element={<><Layout><District /></Layout></>} />
                                {/* Vacancy Entry form */}
                                <Route path='/DesignationForm' element={<><Layout><DesignationForm /></Layout></>} />
                                {/* Employee Reports */}
                                <Route path='/new-joining-report' element={<><Layout><NewjoiningReport /></Layout></>} />
                                <Route path='/left-employee-report' element={<><Layout><LeftemployeeReport /></Layout></>} />
                                <Route path='/cug-report' element={<><Layout><CugReport /></Layout></>} />

                                <Route path='/vacancyReport' element={<><Layout><Vancancy /></Layout></>} />

                        </Routes>
        );
}

export default App;
