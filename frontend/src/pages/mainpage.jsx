

// import React, { useEffect, useState } from "react";

// const styles = `
//   @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap');

//   *, *::before, *::after {
//     box-sizing: border-box;
//     margin: 0;
//     padding: 0;
//   }

//   .hp-root {
//     min-height: 100vh;
//     // background: #f5f3ef;
//     font-family: 'DM Sans', sans-serif;
//     position: relative;
//     overflow: hidden;
//   }

//   /* Subtle geometric background */
//   .hp-bg-decoration {
//     position: fixed;
//     inset: 0;
//     pointer-events: none;
//     z-index: 0;
//   }
//   .hp-bg-circle-1 {
//     position: absolute;
//     width: 600px;
//     height: 600px;
//     border-radius: 50%;
//     background: radial-gradient(circle, rgba(22,163,74,0.07) 0%, transparent 70%);
//     top: -200px;
//     right: -150px;
//   }
//   .hp-bg-circle-2 {
//     position: absolute;
//     width: 400px;
//     height: 400px;
//     border-radius: 50%;
//     background: radial-gradient(circle, rgba(234,179,8,0.06) 0%, transparent 70%);
//     bottom: 100px;
//     left: -100px;
//   }
//   .hp-bg-grid {
//     position: absolute;
//     inset: 0;
//     background-image:
//       linear-gradient(rgba(0,0,0,0.025) 1px, transparent 1px),
//       linear-gradient(90deg, rgba(0,0,0,0.025) 1px, transparent 1px);
//     background-size: 48px 48px;
//   }

//   /* Layout */
//   .hp-container {
//     position: relative;
//     z-index: 1;
//     max-width: 1100px;
//     margin: 0 auto;
//     padding: 56px 48px 64px;
//   }

//   /* Top bar */
//   .hp-topbar {
//     display: flex;
//     align-items: center;
//     justify-content: space-between;
//     margin-bottom: 50px;
//   }
//   .hp-logo {
//     display: flex;
//     align-items: center;
//     gap: 10px;
//   }
//   .hp-logo-dot {
//     width: 10px;
//     height: 10px;
//     border-radius: 50%;
//     background: #16a34a;
//   }
//   .hp-logo-text {
//     font-size: 0.85rem;
//     font-weight: 600;
//     letter-spacing: 0.12em;
//     text-transform: uppercase;
//     color: #1c1917;
//   }
//   .hp-status-pill {
//     display: flex;
//     align-items: center;
//     gap: 7px;
//     background: #fff;
//     border: 1px solid #e7e5e1;
//     border-radius: 100px;
//     padding: 6px 14px;
//     font-size: 0.78rem;
//     font-weight: 500;
//     color: #57534e;
//     box-shadow: 0 1px 3px rgba(0,0,0,0.05);
//   }
//   .hp-status-blink {
//     width: 7px;
//     height: 7px;
//     border-radius: 50%;
//     background: #16a34a;
//     animation: blink 2s ease-in-out infinite;
//   }
//   @keyframes blink {
//     0%, 100% { opacity: 1; }
//     50% { opacity: 0.3; }
//   }

//   /* Hero section */
//   .hp-hero {
//     display: grid;
//     grid-template-columns: 1fr auto;
//     gap: 40px;
//     align-items: start;
//     margin-bottom: 64px;
//   }
//   .hp-greeting-tag {
//     display: inline-flex;
//     align-items: center;
//     gap: 8px;
//     background: rgba(22,163,74,0.08);
//     border: 1px solid rgba(22,163,74,0.2);
//     border-radius: 6px;
//     padding: 5px 12px;
//     font-size: 0.8rem;
//     font-weight: 500;
//     color: #15803d;
//     margin-bottom: 20px;
//     letter-spacing: 0.04em;
//   }
//   .hp-greeting-icon {
//     font-size: 0.95rem;
//   }
//   .hp-headline {
//     font-family: 'Instrument Serif', serif;
//     font-size: clamp(2.6rem, 5vw, 4rem);
//     font-weight: 400;
//     line-height: 1.15;
//     color: #1c1917;
//     margin-bottom: 8px;
//     letter-spacing: -0.01em;
//   }
//   .hp-headline em {
//     font-style: italic;
//     color: #16a34a;
//   }
//   .hp-subheadline {
//     font-family: 'Instrument Serif', serif;
//     font-size: clamp(1.4rem, 3vw, 2rem);
//     font-weight: 400;
//     font-style: italic;
//     color: #78716c;
//     margin-bottom: 24px;
//     line-height: 1.35;
//   }
//   .hp-body-text {
//     font-size: 0.97rem;
//     color: #78716c;
//     line-height: 1.75;
//     max-width: 460px;
//     font-weight: 400;
//   }

//   /* Date card */
//   // .hp-date-card {
//   //   background: #1c1917;
//   //   border-radius: 16px;
//   //   padding: 24px 28px;
//   //   min-width: 160px;
//   //   text-align: center;
//   //   flex-shrink: 0;
//   //   box-shadow: 0 8px 32px rgba(0,0,0,0.18);
//   // }
//   // .hp-date-day {
//   //   font-family: 'Instrument Serif', serif;
//   //   font-size: 3.2rem;
//   //   font-weight: 400;
//   //   color: #fff;
//   //   line-height: 1;
//   //   margin-bottom: 4px;
//   // }
//   // .hp-date-info {
//   //   font-size: 0.78rem;
//   //   font-weight: 500;
//   //   letter-spacing: 0.1em;
//   //   text-transform: uppercase;
//   //   color: #a8a29e;
//   // }
//   // .hp-date-divider {
//   //   width: 24px;
//   //   height: 1px;
//   //   background: #44403c;
//   //   margin: 12px auto;
//   // }
//   // .hp-date-year {
//   //   font-size: 0.75rem;
//   //   color: #57534e;
//   //   font-weight: 500;
//   //   letter-spacing: 0.08em;
//   // }

//     /* Date card */
// .hp-date-card {
   
//   background: transparent; /* changed */
//   border-radius: 16px;
//   padding: 24px 28px;
//   min-width: 160px;
//   text-align: center;
//   flex-shrink: 0;
//    /* smooth shadow */
//   box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);

//   backdrop-filter: blur(6px); /* optional glass effect */
// }

// .hp-date-day {
//   font-family: 'Instrument Serif', serif;
//   font-size: 3.8rem;
//   font-weight: 400;
//   color: #000; /* changed to black */
//   line-height: 1;
//   margin-bottom: 4px;
// }

// .hp-date-info {
//   font-size: 0.78rem;
//   font-weight: 500;
//   letter-spacing: 0.1em;
//   text-transform: uppercase;
//   color: #000; /* changed */
// }

// .hp-date-divider {
//   width: 24px;
//   height: 1px;
//   background: #000; /* changed */
//   margin: 12px auto;
// }

// .hp-date-year {
//   font-size: 0.75rem;
//   color: #000; /* changed */
//   font-weight: 500;
//   letter-spacing: 0.08em;
// }


//   /* Action row */
//   .hp-action-row {
//     display: flex;
//     gap: 14px;
//     margin-bottom: 40px;
//     flex-wrap: wrap;
//   }
//   .hp-btn-primary {
//     display: inline-flex;
//     align-items: center;
//     gap: 8px;
//     background: #16a34a;
//     color: #fff;
//     border: none;
//     border-radius: 10px;
//     padding: 13px 26px;
//     font-size: 0.9rem;
//     font-weight: 600;
//     font-family: 'DM Sans', sans-serif;
//     cursor: pointer;
//     letter-spacing: 0.01em;
//     transition: all 0.2s ease;
//     box-shadow: 0 4px 16px rgba(22,163,74,0.3);
//   }
//   .hp-btn-primary:hover {
//     background: #15803d;
//     transform: translateY(-1px);
//     box-shadow: 0 6px 20px rgba(22,163,74,0.4);
//   }
//   .hp-btn-secondary {
//     display: inline-flex;
//     align-items: center;
//     gap: 8px;
//     background: #fff;
//     color: #1c1917;
//     border: 1.5px solid #e7e5e1;
//     border-radius: 10px;
//     padding: 13px 26px;
//     font-size: 0.9rem;
//     font-weight: 500;
//     font-family: 'DM Sans', sans-serif;
//     cursor: pointer;
//     transition: all 0.2s ease;
//     box-shadow: 0 1px 4px rgba(0,0,0,0.05);
//   }
//   .hp-btn-secondary:hover {
//     border-color: #a8a29e;
//     transform: translateY(-1px);
//     box-shadow: 0 4px 12px rgba(0,0,0,0.08);
//   }

//   /* Stats row */
//   .hp-stats {
//     display: grid;
//     grid-template-columns: repeat(3, 1fr);
//     gap: 20px;
//     margin-bottom: 64px;
//   }
//   .hp-stat-card {
//     background: #fff;
//     border: 1px solid #e7e5e1;
//     border-radius: 16px;
//     padding: 28px 24px;
//     transition: all 0.22s ease;
//     box-shadow: 0 1px 4px rgba(0,0,0,0.04);
//   }
//   .hp-stat-card:hover {
//     border-color: #d4d0ca;
//     transform: translateY(-2px);
//     box-shadow: 0 8px 24px rgba(0,0,0,0.08);
//   }
//   .hp-stat-icon {
//     font-size: 1.4rem;
//     margin-bottom: 16px;
//     display: block;
//   }
//   .hp-stat-num {
//     font-family: 'Instrument Serif', serif;
//     font-size: 2.2rem;
//     font-weight: 400;
//     color: #1c1917;
//     line-height: 1;
//     margin-bottom: 6px;
//   }
//   .hp-stat-label {
//     font-size: 0.8rem;
//     color: #a8a29e;
//     font-weight: 500;
//     letter-spacing: 0.06em;
//     text-transform: uppercase;
//   }
//   .hp-stat-delta {
//     display: inline-flex;
//     align-items: center;
//     gap: 3px;
//     font-size: 0.75rem;
//     font-weight: 600;
//     color: #16a34a;
//     background: rgba(22,163,74,0.08);
//     padding: 2px 8px;
//     border-radius: 100px;
//     margin-top: 10px;
//   }

//   /* Motivational strip */
//   .hp-quote-strip {
//     background: #1c1917;
//     border-radius: 16px;
//     padding: 32px 40px;
//     display: flex;
//     align-items: center;
//     justify-content: space-between;
//     gap: 32px;
//   }
//   .hp-quote-mark {
//     font-family: 'Instrument Serif', serif;
//     font-size: 5rem;
//     color: #44403c;
//     line-height: 1;
//     flex-shrink: 0;
//     margin-top: -16px;
//   }
//   .hp-quote-text {
//     font-family: 'Instrument Serif', serif;
//     font-size: clamp(1.1rem, 2vw, 1.4rem);
//     font-style: italic;
//     color: #e7e5e1;
//     line-height: 1.6;
//     flex: 1;
//   }
//   .hp-quote-badge {
//     flex-shrink: 0;
//     width: 48px;
//     height: 48px;
//     border-radius: 50%;
//     background: #16a34a;
//     display: flex;
//     align-items: center;
//     justify-content: center;
//     font-size: 1.3rem;
//   }

//   /* Responsive */
//   @media (max-width: 900px) {
//     .hp-container {
//       padding: 40px 32px 56px;
//     }
//     .hp-hero {
//       grid-template-columns: 1fr;
//     }
//     .hp-date-card {
//       display: none;
//     }
//     .hp-stats {
//       grid-template-columns: repeat(3, 1fr);
//       gap: 14px;
//     }
//   }
//   @media (max-width: 640px) {
//     .hp-container {
//       padding: 28px 20px 48px;
//     }
//     .hp-topbar {
//       margin-bottom: 48px;
//     }
//     .hp-hero {
//       margin-bottom: 44px;
//     }
//     .hp-stats {
//       grid-template-columns: 1fr 1fr;
//       gap: 12px;
//     }
//     .hp-stats > .hp-stat-card:last-child {
//       grid-column: 1 / -1;
//     }
//     .hp-quote-strip {
//       padding: 24px 24px;
//       flex-direction: column;
//       align-items: flex-start;
//       gap: 16px;
//     }
//     .hp-quote-mark {
//       display: none;
//     }
//     .hp-action-row {
//       margin-bottom: 44px;
//     }
//     .hp-btn-primary, .hp-btn-secondary {
//       width: 100%;
//       justify-content: center;
//     }
//     .hp-stat-card {
//       padding: 22px 18px;
//     }
//     .hp-stat-num {
//       font-size: 1.8rem;
//     }
//   }
// `;

// const HomePage = () => {
//   const [name, setName] = useState("User");

//   useEffect(() => {
//     try {
//       const storedUser = localStorage.getItem("currentUser");
//       if (storedUser && storedUser !== "undefined") {
//         const user = JSON.parse(storedUser);
//         setName(user.name || "User");
//       }
//     } catch (err) {
//       console.log("User fetch error:", err);
//     }
//   }, []);

//   const getGreeting = () => {
//     const hour = new Date().getHours();
//     if (hour < 12) return { text: "Good Morning", icon: "☀️" };
//     if (hour < 17) return { text: "Good Afternoon", icon: "🌤️" };
//     if (hour < 21) return { text: "Good Evening", icon: "🌇" };
//     return { text: "Good Night", icon: "🌙" };
//   };

//   const greeting = getGreeting();

//   const now = new Date();
//   const day = now.getDate();
//   const month = now.toLocaleString("default", { month: "short" }).toUpperCase();
//   const weekday = now.toLocaleString("default", { weekday: "long" }).toUpperCase();
//   const year = now.getFullYear();

//   return (
//     <>
//       <style>{styles}</style>
//       <div className="hp-root">
//         {/* Background decoration */}
//         <div className="hp-bg-decoration">
//           <div className="hp-bg-grid" />
//           <div className="hp-bg-circle-1" />
//           <div className="hp-bg-circle-2" />
//         </div>

//         <div className="hp-container">
//           {/* Top bar */}
//           <div className="hp-topbar">
//             <div className="hp-logo">
//               <div className="hp-logo-dot" />
//               <span className="hp-logo-text">Dashboard</span>
//             </div>
//             {/* <div className="hp-status-pill">
//               <div className="hp-status-blink" />
//               All systems normal
//             </div> */}
//           </div>

 
            
//           {/* Hero */}
//           <div className="hp-hero">
//             <div>
//               <div className="hp-greeting-tag">
//                 <span className="hp-greeting-icon">{greeting.icon}</span>
//                 {greeting.text}
//               </div>
//               <h1 className="hp-headline">
//                 Hey, <em>{name}</em> -
//               </h1>
//               {/* <p className="hp-subheadline">
//                 Let's make today count.
//               </p> */}
//               <p className="hp-subheadline">
//                 Let's make today count.
//               </p>


//               <p className="hp-body-text">
//                 Here’s your complete workforce dashboard — review reports, track plan and actuals, monitor vacancy and excess, and manage recruitment interview plans seamlessly.
//               </p>
//               {/* <p className="hp-body-text">
//                 Your workspace is ready. Everything's in order — dive in, pick up where you left off, and make progress on what matters most.
//               </p> */}
//             </div>
//  <div className="hp-date-card">
//               <div className="hp-date-day">{day}</div>
//               <div className="hp-date-info">{month}</div>
//               <div className="hp-date-divider" />
//               <div className="hp-date-info">{weekday}</div>
//               <div className="hp-date-year">{year}</div>
//             </div>
       
//           </div>      

//           {/* Actions */}
//           {/* <div className="hp-action-row">
//             <button className="hp-btn-primary">
//               <span>⚡</span> Get Started
//             </button>
//             <button className="hp-btn-secondary">
//               <span>📋</span> View Tables
//             </button>
//           </div> */}

//           {/* Stats
//           <div className="hp-stats">
//             <div className="hp-stat-card">
//               <span className="hp-stat-icon">✅</span>
//               <div className="hp-stat-num">24</div>
//               <div className="hp-stat-label">Tasks Done</div>
//               <div className="hp-stat-delta">↑ 12% this week</div>
//             </div>
//             <div className="hp-stat-card">
//               <span className="hp-stat-icon">🔥</span>
//               <div className="hp-stat-num">7</div>
//               <div className="hp-stat-label">Day Streak</div>
//               <div className="hp-stat-delta">↑ Personal best</div>
//             </div>
//             <div className="hp-stat-card">
//               <span className="hp-stat-icon">🎯</span>
//               <div className="hp-stat-num">91%</div>
//               <div className="hp-stat-label">Goal Progress</div>
//               <div className="hp-stat-delta">↑ On track</div>
//             </div>
//           </div> */}

//           {/* Quote strip */}
//           {/* <div className="hp-quote-strip">
//             <div className="hp-quote-mark">"</div>
//             <p className="hp-quote-text">
//               Success is the sum of small efforts, repeated day in and day out.
//             </p>
//             <div className="hp-quote-badge">🚀</div>
//           </div> */}
//         </div>
//       </div>
//     </>
//   );
// };

// export default HomePage;

import React, { useEffect, useState } from "react";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL; // consistent with Header

// ... (keep all the CSS styles from original, unchanged) ...
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap');

  *, *::before, *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  .hp-root {
    min-height: 100vh;
    // background: #f5f3ef;
    font-family: 'DM Sans', sans-serif;
    position: relative;
    overflow: hidden;
  }

  /* Subtle geometric background */
  .hp-bg-decoration {
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 0;
  }
  .hp-bg-circle-1 {
    position: absolute;
    width: 600px;
    height: 600px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(22,163,74,0.07) 0%, transparent 70%);
    top: -200px;
    right: -150px;
  }
  .hp-bg-circle-2 {
    position: absolute;
    width: 400px;
    height: 400px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(234,179,8,0.06) 0%, transparent 70%);
    bottom: 100px;
    left: -100px;
  }
  .hp-bg-grid {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(rgba(0,0,0,0.025) 1px, transparent 1px),
      linear-gradient(90deg, rgba(0,0,0,0.025) 1px, transparent 1px);
    background-size: 48px 48px;
  }

  /* Layout */
  .hp-container {
    position: relative;
    z-index: 1;
    max-width: 1100px;
    margin: 0 auto;
    padding: 56px 48px 64px;
  }

  /* Top bar */
  .hp-topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 50px;
  }
  .hp-logo {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .hp-logo-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #16a34a;
  }
  .hp-logo-text {
    font-size: 0.85rem;
    font-weight: 600;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #1c1917;
  }
  .hp-status-pill {
    display: flex;
    align-items: center;
    gap: 7px;
    background: #fff;
    border: 1px solid #e7e5e1;
    border-radius: 100px;
    padding: 6px 14px;
    font-size: 0.78rem;
    font-weight: 500;
    color: #57534e;
    box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  }
  .hp-status-blink {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #16a34a;
    animation: blink 2s ease-in-out infinite;
  }
  @keyframes blink {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.3; }
  }

  /* Hero section */
  .hp-hero {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 40px;
    align-items: start;
    margin-bottom: 64px;
  }
  .hp-greeting-tag {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: rgba(22,163,74,0.08);
    border: 1px solid rgba(22,163,74,0.2);
    border-radius: 6px;
    padding: 5px 12px;
    font-size: 0.8rem;
    font-weight: 500;
    color: #15803d;
    margin-bottom: 20px;
    letter-spacing: 0.04em;
  }
  .hp-greeting-icon {
    font-size: 0.95rem;
  }
  .hp-headline {
    font-family: 'Instrument Serif', serif;
    font-size: clamp(2.6rem, 5vw, 4rem);
    font-weight: 400;
    line-height: 1.15;
    color: #1c1917;
    margin-bottom: 8px;
    letter-spacing: -0.01em;
  }
  .hp-headline em {
    font-style: italic;
    color: #16a34a;
  }
  .hp-subheadline {
    font-family: 'Instrument Serif', serif;
    font-size: clamp(1.4rem, 3vw, 2rem);
    font-weight: 400;
    font-style: italic;
    color: #78716c;
    margin-bottom: 24px;
    line-height: 1.35;
  }
  .hp-body-text {
    font-size: 0.97rem;
    color: #78716c;
    line-height: 1.75;
    max-width: 460px;
    font-weight: 400;
  }

  /* Date card */
.hp-date-card {
  background: transparent; /* changed */
  border-radius: 16px;
  padding: 24px 28px;
  min-width: 160px;
  text-align: center;
  flex-shrink: 0;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
  backdrop-filter: blur(6px);
}

.hp-date-day {
  font-family: 'Instrument Serif', serif;
  font-size: 3.8rem;
  font-weight: 400;
  color: #000;
  line-height: 1;
  margin-bottom: 4px;
}

.hp-date-info {
  font-size: 0.78rem;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #000;
}

.hp-date-divider {
  width: 24px;
  height: 1px;
  background: #000;
  margin: 12px auto;
}

.hp-date-year {
  font-size: 0.75rem;
  color: #000;
  font-weight: 500;
  letter-spacing: 0.08em;
}

  /* Action row */
  .hp-action-row {
    display: flex;
    gap: 14px;
    margin-bottom: 40px;
    flex-wrap: wrap;
  }
  .hp-btn-primary {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: #16a34a;
    color: #fff;
    border: none;
    border-radius: 10px;
    padding: 13px 26px;
    font-size: 0.9rem;
    font-weight: 600;
    font-family: 'DM Sans', sans-serif;
    cursor: pointer;
    letter-spacing: 0.01em;
    transition: all 0.2s ease;
    box-shadow: 0 4px 16px rgba(22,163,74,0.3);
  }
  .hp-btn-primary:hover {
    background: #15803d;
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(22,163,74,0.4);
  }
  .hp-btn-secondary {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: #fff;
    color: #1c1917;
    border: 1.5px solid #e7e5e1;
    border-radius: 10px;
    padding: 13px 26px;
    font-size: 0.9rem;
    font-weight: 500;
    font-family: 'DM Sans', sans-serif;
    cursor: pointer;
    transition: all 0.2s ease;
    box-shadow: 0 1px 4px rgba(0,0,0,0.05);
  }
  .hp-btn-secondary:hover {
    border-color: #a8a29e;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(0,0,0,0.08);
  }

  /* Stats row */
  .hp-stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 20px;
    margin-bottom: 64px;
  }
  .hp-stat-card {
    background: #fff;
    border: 1px solid #e7e5e1;
    border-radius: 16px;
    padding: 28px 24px;
    transition: all 0.22s ease;
    box-shadow: 0 1px 4px rgba(0,0,0,0.04);
  }
  .hp-stat-card:hover {
    border-color: #d4d0ca;
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0,0,0,0.08);
  }
  .hp-stat-icon {
    font-size: 1.4rem;
    margin-bottom: 16px;
    display: block;
  }
  .hp-stat-num {
    font-family: 'Instrument Serif', serif;
    font-size: 2.2rem;
    font-weight: 400;
    color: #1c1917;
    line-height: 1;
    margin-bottom: 6px;
  }
  .hp-stat-label {
    font-size: 0.8rem;
    color: #a8a29e;
    font-weight: 500;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .hp-stat-delta {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    font-size: 0.75rem;
    font-weight: 600;
    color: #16a34a;
    background: rgba(22,163,74,0.08);
    padding: 2px 8px;
    border-radius: 100px;
    margin-top: 10px;
  }

  /* Motivational strip */
  .hp-quote-strip {
    background: #1c1917;
    border-radius: 16px;
    padding: 32px 40px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 32px;
  }
  .hp-quote-mark {
    font-family: 'Instrument Serif', serif;
    font-size: 5rem;
    color: #44403c;
    line-height: 1;
    flex-shrink: 0;
    margin-top: -16px;
  }
  .hp-quote-text {
    font-family: 'Instrument Serif', serif;
    font-size: clamp(1.1rem, 2vw, 1.4rem);
    font-style: italic;
    color: #e7e5e1;
    line-height: 1.6;
    flex: 1;
  }
  .hp-quote-badge {
    flex-shrink: 0;
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: #16a34a;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.3rem;
  }

  /* Responsive */
  @media (max-width: 900px) {
    .hp-container {
      padding: 40px 32px 56px;
    }
    .hp-hero {
      grid-template-columns: 1fr;
    }
    .hp-date-card {
      display: none;
    }
    .hp-stats {
      grid-template-columns: repeat(3, 1fr);
      gap: 14px;
    }
  }
  @media (max-width: 640px) {
    .hp-container {
      padding: 28px 20px 48px;
    }
    .hp-topbar {
      margin-bottom: 48px;
    }
    .hp-hero {
      margin-bottom: 44px;
    }
    .hp-stats {
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
    .hp-stats > .hp-stat-card:last-child {
      grid-column: 1 / -1;
    }
    .hp-quote-strip {
      padding: 24px 24px;
      flex-direction: column;
      align-items: flex-start;
      gap: 16px;
    }
    .hp-quote-mark {
      display: none;
    }
    .hp-action-row {
      margin-bottom: 44px;
    }
    .hp-btn-primary, .hp-btn-secondary {
      width: 100%;
      justify-content: center;
    }
    .hp-stat-card {
      padding: 22px 18px;
    }
    .hp-stat-num {
      font-size: 1.8rem;
    }
  }
`;

const HomePage = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCurrentUser = async () => {
      const token = localStorage.getItem("authToken"); // ✅ same key as Header

      if (!token) {
        window.location.href = "/"; // redirect to login
        return;
      }

      try {
        const response = await axios.get(`${API_BASE_URL}/auth/current-user`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (response.data.success) {
          setUser(response.data.content); // ✅ matches Header's structure
        } else {
          // If API returns success false, treat as unauthenticated
          localStorage.removeItem("authToken");
          localStorage.removeItem("currentUser");
          window.location.href = "/";
        }
      } catch (error) {
        console.error("Failed to fetch user:", error);
        localStorage.removeItem("authToken");
        localStorage.removeItem("currentUser");
        window.location.href = "/";
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentUser();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return { text: "Good Morning", icon: "☀️" };
    if (hour < 17) return { text: "Good Afternoon", icon: "🌤️" };
    if (hour < 21) return { text: "Good Evening", icon: "🌇" };
    return { text: "Good Night", icon: "🌙" };
  };

  const greeting = getGreeting();
  const name = user?.name || "User";

  const now = new Date();
  const day = now.getDate();
  const month = now.toLocaleString("default", { month: "short" }).toUpperCase();
  const weekday = now.toLocaleString("default", { weekday: "long" }).toUpperCase();
  const year = now.getFullYear();

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div>Loading...</div>
      </div>
    );
  }

  return (
    <>
      <style>{styles}</style>
      <div className="hp-root">
        {/* ... all the JSX from the original HomePage, unchanged ... */}
        {/* Make sure to use the same className structure */}
           <div className="hp-bg-decoration">
          <div className="hp-bg-grid" />
          <div className="hp-bg-circle-1" />
          <div className="hp-bg-circle-2" />
        </div>
        <div className="hp-container">
             <div className="hp-topbar">
            <div className="hp-logo">
              <div className="hp-logo-dot" />
              <span className="hp-logo-text">Dashboard</span>
            </div>
          </div>
          <div className="hp-hero">
            <div>
                 <div className="hp-greeting-tag">
                <span className="hp-greeting-icon">{greeting.icon}</span>
                {greeting.text}
              </div>
              <h1 className="hp-headline">Hey, <em>{name}</em> -</h1>
              <p className="hp-subheadline">Let's make today count.</p>
                   <p className="hp-body-text">
                Here’s your complete workforce dashboard — review reports, track plan and actuals, monitor vacancy and excess, and manage recruitment interview plans seamlessly.
              </p>
            </div>
               <div className="hp-date-card">
              <div className="hp-date-day">{day}</div>
              <div className="hp-date-info">{month}</div>
              <div className="hp-date-divider" />
              <div className="hp-date-info">{weekday}</div>
              <div className="hp-date-year">{year}</div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default HomePage;