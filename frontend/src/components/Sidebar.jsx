import React from 'react';
import { NavLink } from 'react-router-dom';
import { MdDashboard, MdGroup, MdAssessment, MdSettings, MdLogout } from 'react-icons/md';

const Sidebar = () => {
  const baseLinkClasses = "flex items-center p-3 my-1 rounded-lg text-gray-200 hover:bg-blue-700 transition-colors";
  const activeLinkClasses = "bg-cyan-500 text-white font-semibold"; // Warna aktif seperti di gambar

  return (
    <nav className="w-64 h-screen bg-blue-900 text-white flex flex-col p-5">
      
      <div className="flex items-center pb-5 border-b border-blue-800">
        <div className="w-12 h-12 rounded-full bg-cyan-500 flex items-center justify-center font-bold text-xl mr-3">
          JD
        </div>
        <div className="flex flex-col">
          <span className="font-semibold text-sm">John Doe</span>
          <span className="text-xs text-gray-400">johndoe@bank.abc</span>
        </div>
      </div>

      <ul className="mt-6 flex-1">
        <li>
          <NavLink 
            to="/dashboard"
            className={({ isActive }) => 
              `${baseLinkClasses} ${isActive ? activeLinkClasses : ''}`
            }
          >
            <MdDashboard className="text-xl mr-3" />
            <span>Dashboard</span>
          </NavLink>
        </li>
        <li>
          <NavLink 
            to="/nasabah"
            className={({ isActive }) => 
              `${baseLinkClasses} ${isActive ? activeLinkClasses : ''}`
            }
          >
            <MdGroup className="text-xl mr-3" />
            <span>Nasabah</span>
          </NavLink>
        </li>
        <li>
          <NavLink 
            to="/laporan"
            className={({ isActive }) => 
              `${baseLinkClasses} ${isActive ? activeLinkClasses : ''}`
            }
          >
            <MdAssessment className="text-xl mr-3" />
            <span>Laporan</span>
          </NavLink>
        </li>
        <li>
          <NavLink 
            to="/settings"
            className={({ isActive }) => 
              `${baseLinkClasses} ${isActive ? activeLinkClasses : ''}`
            }
          >
            <MdSettings className="text-xl mr-3" />
            <span>Settings</span>
          </NavLink>
        </li>
      </ul>

      <div className="pt-4 border-t border-blue-800">
        <NavLink 
          to="/logout" 
          className="flex items-center p-3 my-1 rounded-lg text-gray-200 hover:bg-red-600 transition-colors"
        >
          <MdLogout className="text-xl mr-3" />
          <span>Logout</span>
        </NavLink>
      </div>
    </nav>
  );
};

export default Sidebar;