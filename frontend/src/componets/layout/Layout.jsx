import { useEffect, useRef, useState } from 'react';
import Sidebar from '../Sidebar.jsx';
import Header from '../Navbar.jsx'; 

const HEADER_HEIGHT = '40px'; 

const Layout = ({ children }) => {
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const sidebarRef = useRef(null);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 992;
      setIsMobile(mobile);
      if (mobile) {
        setSidebarVisible(false);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleSidebar = () => setSidebarVisible(!sidebarVisible);
<Sidebar closeSidebar={toggleSidebar} />

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
      {/* Sidebar (already fixed) */}
      <div
  ref={sidebarRef}
  style={{
    position: 'fixed',
    top: 0,
    left: sidebarVisible ? '0' : '-310px',
    height: '100vh',
    width: '310px',   // sidebar size
    zIndex: 1000,
    transition: 'left 0.3s ease-in-out',
    overflowY: 'auto',   
    overflowX: 'hidden', 
  }}
>
<Sidebar closeSidebar={toggleSidebar} />
</div>


      {/* Main container for Header and Content */}
      <div
        style={{
          marginLeft: sidebarVisible && !isMobile ? '300px' : '0', 
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          transition: 'margin-left 0.3s',
          width: '100%',
        }}
      >
        {/* Header is now wrapped in a fixed container */}
        <div 
          style={{
            // position: 'fixed',
            top: 0,
            left: sidebarVisible && !isMobile ? '300px' : '0',
            right: 0,
            height: HEADER_HEIGHT,
            zIndex: 999, 
           transition: 'margin-left 0.3s ease-in-out', 
          }}
        >
          <Header toggleSidebar={toggleSidebar} />
        </div>
        
        {/* Main page content */}
        <main 
          style={{ 
            // padding: '1.5rem',
            // paddingTop: '40px',
            marginTop: HEADER_HEIGHT, 
            flexGrow: 1, 
            overflowY: 'visible' 
          }}
        >
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;