import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import jwtDecode from "jwt-decode";
      
const useAuthCheck = () => {
  const navigate = useNavigate();

  

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    if (token) {
      try {
        const decoded = jwtDecode(token);
        const now = Date.now() / 1000;

        if (decoded.exp > now) {
          navigate("/dashboard"); 
        } else {
          localStorage.removeItem("authToken");
          navigate("/login"); 
        }
      } catch (err) {
        localStorage.removeItem("authToken");
        navigate("/login");
      }
    } else {
      navigate("/login");
    }
  }, [navigate]);
};

export default useAuthCheck;

// import { useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import jwtDecode from "jwt-decode";

// const useAuthCheck = () => {
//   const navigate = useNavigate();

//   useEffect(() => {
//     const resetRequired = localStorage.getItem("resetRequired");
//     if (resetRequired === "true") {
//       navigate("/reset-password", { replace: true });
//       return;
//     }

//     const token = localStorage.getItem("authToken");
//     if (token) {
//       try {
//         const decoded = jwtDecode(token);
//         const now = Date.now() / 1000;

//         if (decoded.exp > now) {
//           navigate("/dashboard"); // still valid
//         } else {
//           localStorage.removeItem("authToken");
//           navigate("/login");
//         }
//       } catch (err) {
//         localStorage.removeItem("authToken");
//         navigate("/login");
//       }
//     } else {
//       navigate("/login");
//     }
//   }, [navigate]);
// };

// export default useAuthCheck;




// import { useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import jwtDecode from "jwt-decode";

// const useAuthCheck = () => {
//   const navigate = useNavigate();

//   useEffect(() => {
//     const resetRequired = localStorage.getItem("resetRequired");

//     // If password reset is required, redirect to reset page
//     if (resetRequired === "true") {
//       navigate("/reset-password", { replace: true });
//       return;
//     }

//     const token = localStorage.getItem("authToken");

//     if (token) {
//       try {
//         const decoded = jwtDecode(token);
//         const now = Date.now() / 1000; // current time in seconds

//         // Check JWT expiration
//         if (decoded.exp && decoded.exp < now) {
//           // Token expired
//           localStorage.removeItem("authToken");
//           localStorage.removeItem("currentUser");
//           localStorage.removeItem("isAuthenticated");
//           navigate("/login", { replace: true });
//           return;
//         }

//         // Optional: check token date for first login / 30-day expiry
//         if (decoded.Em_token_date) {
//           const tokenDate = new Date(decoded.Em_token_date);
//           const today = new Date();
//           const diffDays = Math.floor(
//             (today - tokenDate) / (1000 * 60 * 60 * 24)
//           );

//           if (diffDays > 30 || decoded.first_login === 0) {
//             // Password expired
//             localStorage.setItem("resetRequired", "true");
//             navigate("/reset-password", { replace: true });
//             return;
//           }
//         }

//         // All good, navigate to dashboard
//         navigate("/dashboard", { replace: true });
//       } catch (err) {
//         // Invalid token
//         localStorage.removeItem("authToken");
//         localStorage.removeItem("currentUser");
//         localStorage.removeItem("isAuthenticated");
//         navigate("/login", { replace: true });
//       }
//     } else {
//       // No token → redirect to login
//       navigate("/login", { replace: true });
//     }
//   }, [navigate]);
// };

// export default useAuthCheck;
