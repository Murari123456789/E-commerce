import React from "react";
import { Mail, Phone, MapPin, Facebook, Twitter, Instagram } from "lucide-react";
import { Link } from "react-router-dom";
// @ts-ignore - Image import
import logo from "/assets/images/Logo.svg";

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand Section */}
          <div className="space-y-4">
            <Link to="/">
              <img src={logo} alt="Logo" className="h-10 w-auto mb-4" />
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed">
              Your trusted destination for quality products and exceptional service.
            </p>
            <div className="flex space-x-4 pt-2">
              <a
                href="#"
                className="text-gray-400 hover:text-blue-500 transition-colors duration-200"
                aria-label="Facebook"
              >
                <Facebook size={20} />
              </a>
              <a
                href="#"
                className="text-gray-400 hover:text-blue-500 transition-colors duration-200"
                aria-label="Twitter"
              >
                <Twitter size={20} />
              </a>
              <a
                href="#"
                className="text-gray-400 hover:text-blue-500 transition-colors duration-200"
                aria-label="Instagram"
              >
                <Instagram size={20} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">
              Quick Links
            </h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link
                  to="/"
                  className="text-gray-400 hover:text-white transition-colors duration-200"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/products"
                  className="text-gray-400 hover:text-white transition-colors duration-200"
                >
                  Products
                </Link>
              </li>
              <li>
                <Link
                  to="/warranty"
                  className="text-gray-400 hover:text-white transition-colors duration-200"
                >
                  Warranty
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="text-gray-400 hover:text-white transition-colors duration-200"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">
              Customer Service
            </h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link
                  to="/order-history"
                  className="text-gray-400 hover:text-white transition-colors duration-200"
                >
                  Order History
                </Link>
              </li>
              <li>
                <Link
                  to="/wishlist"
                  className="text-gray-400 hover:text-white transition-colors duration-200"
                >
                  Wishlist
                </Link>
              </li>
              <li>
                <Link
                  to="/cart"
                  className="text-gray-400 hover:text-white transition-colors duration-200"
                >
                  Shopping Cart
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">
              Contact
            </h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start">
                <Phone size={16} className="mr-3 mt-0.5 flex-shrink-0 text-gray-400" />
                <span className="text-gray-400">+977 9742858522</span>
              </li>
              <li className="flex items-start">
                <Mail size={16} className="mr-3 mt-0.5 flex-shrink-0 text-gray-400" />
                <a
                  href="mailto:corestore2025@gmail.com"
                  className="text-gray-400 hover:text-white transition-colors duration-200"
                >
                  corestore2025@gmail.com
                </a>
              </li>
              <li className="flex items-start">
                <MapPin size={16} className="mr-3 mt-0.5 flex-shrink-0 text-gray-400" />
                <span className="text-gray-400">Bafal, Kathmandu, Nepal</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-12 pt-8 border-t border-gray-800 text-center">
          <p className="text-sm text-gray-500">
            © {new Date().getFullYear()} Core Store. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;