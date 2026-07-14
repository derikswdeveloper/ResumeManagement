
// // src/pages/LoginPage/LoginPage.jsx

// import React, { useState, useEffect } from "react";
// import { useNavigate, useLocation } from "react-router-dom";
// import { Spinner } from "react-bootstrap";
// import { Person, Lock } from "react-bootstrap-icons";
// import axios from "axios";
// import {jwtDecode } from "jwt-decode";
// import "../loginPage/LoginPage.css";

// const LoginPage = () => {
//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");
//   const [isLoading, setIsLoading] = useState(false);
//   const [error, setError] = useState("");
//   const navigate = useNavigate();
//   const location = useLocation();

//   const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;


//   useEffect(() => {
//     const token = localStorage.getItem("authToken");
//     const resetRequired = localStorage.getItem("resetRequired");

//     // if (resetRequired === "true") {
//     //   navigate("/reset-password", { replace: true });
//     //   return;
//     // }

//     if (token) {
//       try {
//         const decoded = jwtDecode(token); 
//         localStorage.setItem("currentUser", JSON.stringify(decoded));
//         navigate("/main", { replace: true });
//       } catch {
//         localStorage.removeItem("authToken");
//         localStorage.removeItem("currentUser");
//         localStorage.removeItem("isAuthenticated");
//         localStorage.removeItem("resetRequired");
//       }
//     }
//   }, []);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError("");
//     setIsLoading(true);

//     try {
//       const response = await axios.post(`${API_BASE_URL}/auth/login`, {
//         EmployeeID: username.trim(),
//         password: password.trim(),
//       });

//       if (response.data.success && response.data.content) {
//         const { resetRequired, token } = response.data.content;

//         // if (resetRequired) {
//         //   // First login → redirect to reset page
//         //   localStorage.setItem("resetRequired", "true");
//         //   navigate("/reset-password", { replace: true });
//         //   return;
//         // }

//         if (token) {
//           const decoded = jwtDecode(token);
//           localStorage.setItem("authToken", token);
//           localStorage.setItem("currentUser", JSON.stringify(decoded));
//           localStorage.setItem("isAuthenticated", "true");
//           localStorage.removeItem("resetRequired"); // ensure cleared

//           const redirectPath =
//             (location.state?.from?.pathname || "/main") +
//             (location.state?.from?.search || "");
//           navigate(redirectPath, { replace: true });
//         } else {
//           setError("Login response from server was incomplete.");
//         }
//       } else {
//         setError(response.data.message || "Invalid credentials.");
//       }
//     } catch (err) {
//       setError(
//         err.response?.data?.message || "Server error. Please try again."
//       );
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <div className="page-container">
//       <div className="shape shape1"></div>
//       <div className="shape shape2"></div>
//       <div className="shape shape3"></div>

//       <div className="form-wrapper">
//         <h2 className="header">Login</h2>
//         <p className="sub-header">Derik Groups Portal</p>
//         <form onSubmit={handleSubmit}>
//           <div className="input-box">
//             <Person className="icon" size={20} />
//             <input
//               type="text"
//               id="username"
//               value={username}
//               onChange={(e) => setUsername(e.target.value)}
//               required
//               autoComplete="username"
//             />
//             <label htmlFor="username">Employee ID</label>
//           </div>

//           <div className="input-box">
//             <Lock className="icon" size={20} />
//             <input
//               type="password"
//               id="password"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               required
//               autoComplete="current-password"
//             />
//             <label htmlFor="password">Password</label>
//           </div>

//           {error && (
//             <p className="text-danger small text-center mb-3">{error}</p>
//           )}

//           <div className="d-grid mt-4">
//             <button
//               type="submit"
//               className="submit-button"
//               disabled={isLoading}
//             >
//               {isLoading ? <Spinner animation="border" size="sm" /> : "Sign In"}
//             </button>
//           </div>

//           {/* <a href="/reset-password" className="forgot-link">
//             Reset password?
//           </a> */}
//         </form>
//       </div>
//     </div>
//   );
// };

// export default LoginPage;


import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import { Spinner } from "react-bootstrap";
import { Person, Lock } from "react-bootstrap-icons";

import axios from "axios";
import "../loginPage/LoginPage.css";


const LoginPage = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const location = useLocation();

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;


  // CHECK TOKEN ON PAGE LOAD
  // useEffect(() => {
  //   const token = localStorage.getItem("authToken");

  //   if (token) {
  //     navigate("/main", { replace: true });
  //   }
  // }, []);
  useEffect(() => {

    const checkAuth = async () => {

      try {

        const token =
          localStorage.getItem("authToken");

        if (!token) return;

        const response = await axios.get(
          `${API_BASE_URL}/auth/current-user`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.data.success) {

          const user = response.data.content;

          navigate("/main", {
            replace: true,
          });

        }

      } catch (error) {

        console.error(
          "Auth validation failed:",
          error
        );

        localStorage.removeItem(
          "authToken"
        );
        navigate("/", {              //added
          replace: true
        });
      }
    };

    checkAuth();

  }, []);


  // LOGIN
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setIsLoading(true);

    try {
      // LOGIN API
      const response = await axios.post(
        `${API_BASE_URL}/auth/login`,
        {
          EmployeeID: username.trim(),
          password: password.trim(),
        }
      );

      if (
        response.data.success &&
        response.data.content?.token
      ) {
        const token = response.data.content.token;

        // SAVE TOKEN ONLY
        localStorage.setItem("authToken", token);

        // OPTIONAL USER VALIDATION
        await axios.get(
          `${API_BASE_URL}/auth/current-user`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        // REDIRECT
        const redirectPath =
          (location.state?.from?.pathname || "/main") +
          (location.state?.from?.search || "");

        navigate(redirectPath, { replace: true });

      } else {
        setError(
          response.data.message ||
          "Invalid credentials"
        );
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Server error. Please try again."
      );

      // CLEAR INVALID TOKEN
      localStorage.removeItem("authToken");

    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div className="page-container">

      <div className="shape shape1"></div>
      <div className="shape shape2"></div>
      <div className="shape shape3"></div>

      <div className="form-wrapper">

        <h2 className="header">Login</h2>

        <p className="sub-header">
          Derik Groups Portal
        </p>

        <form onSubmit={handleSubmit}>

          {/* USERNAME */}
          <div className="input-box">
            <Person className="icon" size={20} />

            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) =>
                setUsername(e.target.value)
              }
              required
              autoComplete="username"
            />

            <label htmlFor="username">
              Employee ID
            </label>
          </div>


          {/* PASSWORD */}
          <div className="input-box">
            <Lock className="icon" size={20} />

            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              required
              autoComplete="current-password"
            />

            <label htmlFor="password">
              Password
            </label>
          </div>


          {/* ERROR */}
          {error && (
            <p className="text-danger small text-center mb-3">
              {error}
            </p>
          )}


          {/* SUBMIT */}
          <div className="d-grid mt-4">
            <button
              type="submit"
              className="submit-button"
              disabled={isLoading}
            >
              {isLoading ? (
                <Spinner
                  animation="border"
                  size="sm"
                />
              ) : (
                "Sign In"
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default LoginPage;
