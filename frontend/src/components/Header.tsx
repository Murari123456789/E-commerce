import React, { useState, useEffect, useRef, ChangeEvent, FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { ShoppingCart, Heart, Search, Menu, User, LogOut, Package, Clock, X } from "lucide-react";
import { useCart } from "../Context/cartContext";
import { useWishlist } from "../Context/wishlistContext";
import { toast } from "react-toastify";

interface NavItemProps {
  to: string;
  isActive: boolean;
  children: React.ReactNode;
  onClick: () => void;
}

const NavItem: React.FC<NavItemProps> = ({ to, isActive, children, onClick }) => (
  <Link
    to={to}
    onClick={onClick}
    className={`px-4 py-2 text-sm font-medium transition-colors duration-200 ${
      isActive
        ? "text-blue-600 border-b-2 border-blue-600"
        : "text-gray-700 hover:text-blue-600"
    }`}
  >
    {children}
  </Link>
);

interface IconButtonProps {
  to: string;
  count: number;
  icon: React.ReactNode;
  ariaLabel: string;
}

const IconButton: React.FC<IconButtonProps> = ({ to, count, icon, ariaLabel }) => (
  <Link
    to={to}
    className="relative p-2 text-gray-700 hover:text-blue-600 transition-colors duration-200"
    aria-label={ariaLabel}
  >
    {icon}
    {count > 0 && (
      <span className="absolute top-0 right-0 bg-blue-600 text-white text-xs font-semibold rounded-full w-5 h-5 flex items-center justify-center">
        {count}
      </span>
    )}
  </Link>
);


const Header: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  const [auth, setAuth] = useState<{ isLoggedIn: boolean; userRole: string }>(() => ({
    isLoggedIn: !!localStorage.getItem("token"),
    userRole: localStorage.getItem("role") || ""
  }));
  const [isScrolled, setIsScrolled] = useState<boolean>(false);
  const { cartItems } = useCart();
  const { wishlistItems } = useWishlist();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleStorageChange = () => {
      setAuth({
        isLoggedIn: !!localStorage.getItem("token"),
        userRole: localStorage.getItem("role") || ""
      });
    };

    handleStorageChange();
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    if (isMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMenuOpen]);

  const handleLogout = async () => {
    try {
      await axios.get("http://localhost:5001/api/user/logout", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        withCredentials: true,
      });
      localStorage.clear();
      setAuth({ isLoggedIn: false, userRole: "" });
      toast.success("Logged out successfully");
      navigate("/");
    } catch (error) {
      localStorage.clear();
      setAuth({ isLoggedIn: false, userRole: "" });
      toast.info("Session cleared");
      navigate("/");
    }
  };

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
    setIsMenuOpen(false);
    searchInputRef.current?.blur();
  };

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header
      className={`w-full fixed top-0 z-50 bg-white transition-shadow duration-300 ${
        isScrolled ? "shadow-md" : "shadow-sm"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Header */}
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex-shrink-0 mr-6 lg:mr-8">
            <img 
              src="/assets/images/Logo.svg" 
              alt="Core Store Logo" 
              className="h-12 w-auto object-contain"
              onError={(e) => {
                console.error('Logo failed to load');
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6 lg:space-x-8">
            <NavItem
              to="/"
              isActive={location.pathname === "/"}
              onClick={closeMenu}
            >
              Home
            </NavItem>
            <NavItem
              to="/products"
              isActive={location.pathname === "/products"}
              onClick={closeMenu}
            >
              Products
            </NavItem>
            <NavItem
              to="/warranty"
              isActive={location.pathname === "/warranty"}
              onClick={closeMenu}
            >
              Warranty
            </NavItem>
            <NavItem
              to="/contact"
              isActive={location.pathname === "/contact"}
              onClick={closeMenu}
            >
              Contact
            </NavItem>
          </nav>

          {/* Search Bar (Desktop) */}
          <form
            onSubmit={handleSearch}
            className="hidden lg:flex flex-1 max-w-md mx-6 lg:mx-8"
          >
            <div className="relative w-full">
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setSearchQuery(e.target.value)
                }
                className="w-full pl-4 pr-12 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-gray-400 hover:text-blue-600 transition-colors"
                aria-label="Search"
              >
                <Search size={18} />
              </button>
            </div>
          </form>

          {/* Right Side Icons */}
          <div className="flex items-center space-x-2 sm:space-x-3 lg:space-x-4 ml-4 lg:ml-6">
            <IconButton
              to="/wishlist"
              count={wishlistItems.length}
              icon={<Heart size={22} />}
              ariaLabel="Wishlist"
            />
            <IconButton
              to="/cart"
              count={cartItems.length}
              icon={<ShoppingCart size={22} />}
              ariaLabel="Shopping Cart"
            />

            {/* User Menu */}
            {auth.isLoggedIn ? (
              <div className="relative hidden md:block" ref={menuRef}>
                <button
                  className="flex items-center space-x-2 p-2 text-gray-700 hover:text-blue-600 transition-colors"
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                >
                  <User size={22} />
                </button>
                {isMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                    <Link
                      to="/profile"
                      onClick={closeMenu}
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <User size={16} className="mr-3" />
                      My Profile
                    </Link>
                    <Link
                      to="/order-history"
                      onClick={closeMenu}
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <Clock size={16} className="mr-3" />
                      Order History
                    </Link>
                    {auth.userRole === "admin" && (
                      <Link
                        to="/admin"
                        onClick={closeMenu}
                        className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <Package size={16} className="mr-3" />
                        Admin Panel
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut size={16} className="mr-3" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/sign-in"
                className="hidden md:flex items-center space-x-2 px-4 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
              >
                <User size={20} />
                <span>Sign In</span>
              </Link>
            )}

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2 text-gray-700 hover:text-blue-600 transition-colors"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Toggle menu"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white">
          <div className="px-4 py-4 space-y-4">
            {/* Mobile Search */}
            <form onSubmit={handleSearch}>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    setSearchQuery(e.target.value)
                  }
                  className="w-full pl-4 pr-12 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-gray-400"
                >
                  <Search size={18} />
                </button>
              </div>
            </form>

            {/* Mobile Navigation */}
            <nav className="space-y-1">
              <Link
                to="/"
                onClick={closeMenu}
                className={`block px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === "/"
                    ? "text-blue-600 bg-blue-50"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                Home
              </Link>
              <Link
                to="/products"
                onClick={closeMenu}
                className={`block px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === "/products"
                    ? "text-blue-600 bg-blue-50"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                Products
              </Link>
              <Link
                to="/warranty"
                onClick={closeMenu}
                className={`block px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === "/warranty"
                    ? "text-blue-600 bg-blue-50"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                Warranty
              </Link>
              <Link
                to="/contact"
                onClick={closeMenu}
                className={`block px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === "/contact"
                    ? "text-blue-600 bg-blue-50"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                Contact
              </Link>
            </nav>

            {/* Mobile Account Menu */}
            <div className="pt-4 border-t border-gray-200">
              {auth.isLoggedIn ? (
                <div className="space-y-1">
                  <Link
                    to="/profile"
                    onClick={closeMenu}
                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                  >
                    <User size={18} className="mr-3" />
                    My Profile
                  </Link>
                  <Link
                    to="/order-history"
                    onClick={closeMenu}
                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                  >
                    <Clock size={18} className="mr-3" />
                    Order History
                  </Link>
                  {auth.userRole === "admin" && (
                    <Link
                      to="/admin"
                      onClick={closeMenu}
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                    >
                      <Package size={18} className="mr-3" />
                      Admin Panel
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      handleLogout();
                      closeMenu();
                    }}
                    className="w-full flex items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <LogOut size={18} className="mr-3" />
                    Sign Out
                  </button>
                </div>
              ) : (
                <Link
                  to="/sign-in"
                  onClick={closeMenu}
                  className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <User size={18} className="mr-3" />
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;