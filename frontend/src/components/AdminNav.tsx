import React, { useEffect, useState, useRef, MouseEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Home,
  Box,
  ShoppingCart,
  Users,
  Menu,
  X,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Mail,
} from "lucide-react";
import { toast } from "react-toastify";
// NOTE: Removed image import to resolve compilation error. Using text logo instead.
// import logo from "/assets/images/Logo.svg"; 

// Color constants
const PRIMARY_COLOR = "text-blue-600";
const PRIMARY_BG = "bg-blue-600";
const HOVER_BG = "hover:bg-blue-50";

interface NavLink {
  title: string;
  path: string;
  icon: React.ReactNode;
}

interface SidebarLinkProps {
  link: NavLink;
  isActive: (path: string) => boolean;
  isCollapsed: boolean;
  onClick: () => void;
}

const SidebarLink: React.FC<SidebarLinkProps> = ({ link, isActive, isCollapsed, onClick }) => {
  const active = isActive(link.path);
  return (
    <li>
      <Link
        to={link.path}
        onClick={onClick}
        className={`flex items-center ${
          isCollapsed ? "justify-center" : "space-x-4"
        } px-4 py-3 rounded-lg text-base font-medium transition-all duration-200 
        ${active
          ? `${PRIMARY_BG} text-white font-semibold`
          : `text-gray-700 ${HOVER_BG} hover:text-blue-600`
        }
        `}
        title={isCollapsed ? link.title : link.title}
      >
        <span className={active ? "text-white" : "text-gray-600"}>{link.icon}</span>
        {!isCollapsed && <span>{link.title}</span>}
      </Link>
    </li>
  );
};


const AdminSidebar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(!!localStorage.getItem("token"));
  const [userRole, setUserRole] = useState<string>(localStorage.getItem("role") || "");
  const sidebarRef = useRef<HTMLElement>(null);

  const navLinks: NavLink[] = [
    { title: "Dashboard", path: "/admin", icon: <Home size={20} /> },
    { title: "Products", path: "/admin/products", icon: <Box size={20} /> },
    { title: "Orders", path: "/admin/orders", icon: <ShoppingCart size={20} /> },
    { title: "Users", path: "/admin/users", icon: <Users size={20} /> },
    { title: "Contact Messages", path: "/admin/contact-messages", icon: <Mail size={20} /> },
  ];

  useEffect(() => {
    const checkAuthStatus = () => {
      const token = localStorage.getItem("token");
      const role = localStorage.getItem("role");
      setIsLoggedIn(!!token);
      setUserRole(role || "");
      if (!token || role !== "admin") {
        toast.error("Access Denied. Please log in as Admin.");
        navigate("/sign-in", { replace: true });
      }
    };

    checkAuthStatus();
    window.addEventListener("storage", checkAuthStatus);

    return () => window.removeEventListener("storage", checkAuthStatus);
  }, [navigate]);

  useEffect(() => {
    // Add logic to hide sidebar on mobile when navigating
    if (isSidebarOpen) {
      setIsSidebarOpen(false);
    }
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (sidebarRef.current && !sidebarRef.current.contains(event.target as Node) && isSidebarOpen) {
        setIsSidebarOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside as any);
    return () => document.removeEventListener("mousedown", handleClickOutside as any);
  }, [isSidebarOpen]);

  useEffect(() => {
    const savedState = localStorage.getItem("adminSidebarCollapsed");
    if (savedState !== null) {
      setIsCollapsed(JSON.parse(savedState));
    }
  }, []);

  const toggleCollapse = () => {
    const newState = !isCollapsed;
    setIsCollapsed(newState);
    localStorage.setItem("adminSidebarCollapsed", JSON.stringify(newState));
  };

  const handleLogout = async () => {
    try {
      await axios.get("http://localhost:5001/api/user/logout", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        withCredentials: true,
      });
      toast.success("Logged out successfully");
    } catch (error) {
      console.error("Logout failed:", error);
      toast.info("Session cleared locally");
    } finally {
      localStorage.clear();
      setIsLoggedIn(false);
      setUserRole("");
      setIsSidebarOpen(false);
      navigate("/", { replace: true });
      // Trigger a storage event to update other components (like Header)
      window.dispatchEvent(new Event("storage")); 
    }
  };

  const isActive = (path: string): boolean => {
    if (path === "/admin") {
      return location.pathname === "/admin";
    }
    // Check if the current path starts with the link path for sub-routes
    return location.pathname.startsWith(path);
  };

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="fixed top-4 left-4 z-50 md:hidden p-3 rounded-lg bg-blue-600 text-white shadow-lg hover:bg-blue-700 transition-colors"
        aria-label={isSidebarOpen ? "Close sidebar" : "Open sidebar"}
      >
        {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      <aside
        ref={sidebarRef}
        className={`fixed top-0 left-0 h-full z-40 transform transition-all duration-300 
        ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"} 
        md:translate-x-0 md:static md:min-h-screen border-r border-gray-200 bg-white shadow-2xl md:shadow-none
        ${isCollapsed ? "md:w-20" : "md:w-64"} 
        w-64`}
      >
        <div className="flex flex-col h-full relative">
          
          {/* Collapse Toggle Button (Desktop Only) */}
          <button
            onClick={toggleCollapse}
            className="hidden md:flex absolute -right-3 top-20 z-10 p-1.5 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-colors"
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>

          {/* Logo & Title Section (Using Text Logo) */}
          <div className={`py-6 border-b border-gray-200 ${isCollapsed ? "flex justify-center" : "px-6"}`}>
            <Link to="/admin" className="flex items-center space-x-2">
              <span className={`text-xl font-bold ${isCollapsed ? "hidden" : "block"}`}>
                <span className="text-blue-600">Admin</span>
              </span>
              {isCollapsed && (
                <span className="text-xl font-bold text-blue-600">A</span>
              )}
            </Link>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 overflow-y-auto py-6">
            <ul className={`space-y-1 ${isCollapsed ? "px-2" : "px-4"}`}>
              {navLinks.map((link, index) => (
                <SidebarLink
                  key={index}
                  link={link}
                  isActive={isActive}
                  isCollapsed={isCollapsed}
                  onClick={() => setIsSidebarOpen(false)}
                />
              ))}
            </ul>
          </nav>

          {/* Footer/Logout Section */}
          {isLoggedIn && (
            <div className={`p-4 border-t border-gray-100 ${isCollapsed ? "flex justify-center" : ""}`}>
              <button
                onClick={handleLogout}
                className={`flex items-center ${
                  isCollapsed ? "justify-center w-12 h-12" : "space-x-3 w-full px-4 py-3"
                } text-red-600 hover:bg-red-50 rounded-lg transition-colors`}
                title={isCollapsed ? "Sign Out" : "Sign Out"}
              >
                <LogOut size={20} />
                {!isCollapsed && <span className="font-medium">Sign Out</span>}
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Backdrop */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </>
  );
};

export default AdminSidebar;