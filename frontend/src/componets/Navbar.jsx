// // src/components/Header.jsx (or Navbar.jsx)

// import React, { useState, useEffect } from 'react';
// // ✅ Correct import (named import)
// import { jwtDecode } from 'jwt-decode';
// import { List, BoxArrowRight } from 'react-bootstrap-icons';
// import Dropdown from 'react-bootstrap/Dropdown';

// const Header = ({ toggleSidebar }) => {
//   //   const [dbHost, setDbHost] = useState("");

//   // useEffect(() => {
//   //   axios.get("/api/server-info")
//   //     .then(res => setDbHost(res.data.dbHost))
//   //     .catch(err => console.log(err));
//   // }, []);

//   const [currentUser, setCurrentUser] = useState(null);

//   useEffect(() => {
//     // We will define a variable to hold the user data we find
//     let userDataSource = null;

//     // First, try to get the full user object directly from localStorage. It's faster.
//     const storedUser = localStorage.getItem('currentUser');
//     if (storedUser && storedUser !== 'undefined') {
//       try {
//         // If we successfully parse the user, we have our data.
//         userDataSource = JSON.parse(storedUser);
//       } catch (error) {
//         console.error('Failed to parse stored user:', error);
//         localStorage.removeItem('currentUser'); // Clear corrupted data
//       }
//     }

//     // If we couldn't get the user from localStorage, fall back to decoding the token.
//     if (!userDataSource) {
//       const token = localStorage.getItem('authToken');
//       if (token) {
//         try {
//           const decoded = jwtDecode(token); 
//           // Use the decoded token as our user data.
//           userDataSource = decoded;
//         } catch (error) {
//           console.error('Invalid token:', error);
//           // If token is bad, clear everything to force a new login.
//           localStorage.removeItem('authToken');
//           localStorage.removeItem('currentUser');
//           window.location.href = '/'; // Force logout
//           return; // Stop execution
//         }
//       }
//     }

//     // Finally, if we have found a user from either source, set the state.
//     if (userDataSource) {
//       setCurrentUser({
//         empId: userDataSource.empId || userDataSource.empid || "",
//         name: userDataSource.name || "User",
//         role: userDataSource.role ? userDataSource.role.trim() : "Unknown",
//       });
//     }

//   }, []);

//   const handleLogout = () => {
//     localStorage.removeItem('authToken');
//     localStorage.removeItem('currentUser');
//     localStorage.removeItem('isAuthenticated'); // Also remove this flag
//     window.location.href = '/'; // Redirect to the login selection or login page
//   };

//   return (
//     <header
//       className="d-flex justify-content-between align-items-center p-3 bg-white shadow-sm"
//       style={{ borderBottom: '1px solid #e5e7eb' }}
//     >
      
//       <div className="d-flex align-items-center">
//         <button
//           className="btn btn-light"
//           onClick={toggleSidebar}
//           aria-label="Toggle Sidebar"
//         >
//           <List size={20} />
//         </button>
//       </div>




//       <div className="d-flex align-items-center">
//          {/* <span className="text-light">Server: {dbHost}</span> */}
//         <Dropdown align="end">
//           <Dropdown.Toggle variant="light" id="dropdown-user-profile">
//             {/* Show user's name on the button once loaded, otherwise show Profile */}
//             {'Profile'}
//           </Dropdown.Toggle>

//           <Dropdown.Menu>
//            <Dropdown.Header>
//               Signed in as<br />
//               <strong>{currentUser?.name}</strong> <br />
//               <small>EmpID: {currentUser?.empId}</small> <br />
//               <small>Role: {currentUser?.role}</small>
//             </Dropdown.Header>

//             <Dropdown.Divider />
//             <Dropdown.Item
//               onClick={handleLogout}
//               className="d-flex align-items-center gap-2 text-danger"
//             >
//               <BoxArrowRight />
//               Logout
//             </Dropdown.Item>
//           </Dropdown.Menu>
//         </Dropdown>
//       </div>
//     </header>
//   );
// };

// export default Header;

// // src/components/ Navbar.jsx

// import React, { useState, useEffect } from 'react';
// import { jwtDecode } from 'jwt-decode';
// import { List, BoxArrowRight } from 'react-bootstrap-icons';
// import Dropdown from 'react-bootstrap/Dropdown';

// const Header = ({ toggleSidebar }) => {

//   const [currentUser, setCurrentUser] = useState(null);

//   useEffect(() => {
//     let userDataSource = null;

//     const storedUser = localStorage.getItem('currentUser');
//     if (storedUser && storedUser !== 'undefined') {
//       try {
//         userDataSource = JSON.parse(storedUser);
//       } catch (error) {
//         console.error('Failed to parse stored user:', error);
//         localStorage.removeItem('currentUser'); 
//       }
//     }
//     if (!userDataSource) {
//       const token = localStorage.getItem('authToken');
//       if (token) {
//         try {
//           const decoded = jwtDecode(token); 
//           userDataSource = decoded;
//         } catch (error) {
//           console.error('Invalid token:', error);
//           localStorage.removeItem('authToken');
//           localStorage.removeItem('currentUser');
//           window.location.href = '/';
//           return; 
//         }
//       }
//     }
//     if (userDataSource) {
//       setCurrentUser({
//         empId: userDataSource.empId || userDataSource.empid || "",
//         name: userDataSource.name || "User",
//         role: userDataSource.role ? userDataSource.role.trim() : "Unknown",
//       });
//     }

//   }, []);

//   const handleLogout = () => {
//     localStorage.removeItem('authToken');
//     localStorage.removeItem('currentUser');
//     localStorage.removeItem('isAuthenticated'); 
//     window.location.href = '/'; 
//   };

//   return (
//     <header
//       className="d-flex justify-content-between align-items-center p-3 bg-white shadow-sm"
//       style={{ borderBottom: '1px solid #e5e7eb' }}
//     >
      
//       <div className="d-flex align-items-center">
//         <button
//           className="btn btn-light"
//           onClick={toggleSidebar}
//           aria-label="Toggle Sidebar"
//         >
//           <List size={20} />
//         </button>
//       </div>

//       <div className="d-flex align-items-center">
//         <Dropdown align="end">
//           <Dropdown.Toggle variant="light" id="dropdown-user-profile">
//             {'Profile'}
//           </Dropdown.Toggle>

//           <Dropdown.Menu>
//            <Dropdown.Header>
//               Signed in as<br />
//               <strong>{currentUser?.name}</strong> <br />
//               <small>EmpID: {currentUser?.empId}</small> <br />
//               <small>Role: {currentUser?.role}</small>
//             </Dropdown.Header>

//             <Dropdown.Divider />
//             <Dropdown.Item
//               onClick={handleLogout}
//               className="d-flex align-items-center gap-2 text-danger"
//             >
//               <BoxArrowRight />
//               Logout
//             </Dropdown.Item>
//           </Dropdown.Menu>
//         </Dropdown>
//       </div>
//     </header>
//   );
// };

// export default Header;


import React, { useState, useEffect } from "react";

import {
  List,
  BoxArrowRight,
} from "react-bootstrap-icons";

import Dropdown from "react-bootstrap/Dropdown";

import axios from "axios";

const Header = ({ toggleSidebar }) => {

  const [currentUser, setCurrentUser] =
    useState(null);

  const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL;


  // LOAD CURRENT USER
  useEffect(() => {

    const fetchCurrentUser = async () => {

      try {
        const token =
          localStorage.getItem("authToken");

        if (!token) {
          window.location.href = "/";
          return;
        }

        const response = await axios.get(
          `${API_BASE_URL}/auth/current-user`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.data.success) {

          setCurrentUser(
            response.data.content
          );

        }

      } catch (error) {

        console.error(
          "Failed to fetch user:",
          error
        );

        localStorage.removeItem("authToken");

        window.location.href = "/";
      }
    };

    fetchCurrentUser();

  }, []);


  // LOGOUT
  const handleLogout = () => {

    localStorage.removeItem("authToken");
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');

    window.location.href = "/";
  };


  return (
    <header
      className="d-flex justify-content-between align-items-center p-3 bg-white shadow-sm"
      style={{
        borderBottom: "1px solid #e5e7eb",
      }}
    >

      {/* LEFT */}
      <div className="d-flex align-items-center">

        <button
          className="btn btn-light"
          onClick={toggleSidebar}
          aria-label="Toggle Sidebar"
        >
          <List size={20} />
        </button>

      </div>


      {/* RIGHT */}
      <div className="d-flex align-items-center">

        <Dropdown align="end">

          <Dropdown.Toggle
            variant="light"
            id="dropdown-user-profile"
          >
            Profile
          </Dropdown.Toggle>

          <Dropdown.Menu>

            <Dropdown.Header>
              Signed in as
              <br />

              <strong>
                {currentUser?.name || "User"}
              </strong>

              <br />

              <small>
                EmpID:
                {" "}
                {currentUser?.empId || "-"}
              </small>

              <br />

              <small>
                Role:
                {" "}
                {currentUser?.role || "-"}
              </small>

            </Dropdown.Header>

            <Dropdown.Divider />

            <Dropdown.Item
              onClick={handleLogout}
              className="d-flex align-items-center gap-2 text-danger"
            >
              <BoxArrowRight />

              Logout

            </Dropdown.Item>

          </Dropdown.Menu>

        </Dropdown>

      </div>

    </header>
  );
};

export default Header;
