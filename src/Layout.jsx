import { useState } from 'react';
import NavBar from './components/NavBar.jsx';
import Sidebar from './components/SideBar/SideBar.jsx';
import { Outlet } from 'react-router-dom';
import usePermission from './hooks/usePermission.js';
// import routesData
import {
  GraduationCap, Receipt, UserPlus,
  TrendingUp, UserCheck, FileEdit,
  BarChart3, Contact, UserCog, FileText, Ticket, CalendarCheck
} from "lucide-react";

function Layout() {
  const { PERMISSIONS } = usePermission()
  const [isSidebarOpen, setSidebarOpen] = useState(false);




  const menuSections = [
    {
      title: "Student Management",
      items: [
        {
          label: "Student List",
          route: "/student_list",
          icon: GraduationCap,
          color: "text-blue-500",
          permissionName: PERMISSIONS.STUDENT_LIST
        },
        {
          label: "Fees",
          route: "/fees",
          icon: Receipt,
          color: "text-emerald-500",
          permissionNames: [PERMISSIONS.VIEW_FEE_DATA, PERMISSIONS.FEES_ANALYTICS]
        },
        {
          label: "Add Student",
          route: "/admission",
          icon: UserPlus,
          color: "text-teal-500",
          permissionName: PERMISSIONS.ADMISSION
        },
        {
          label: "Promotion & TC",
          route: "/promote_and_tc",
          icon: TrendingUp,
          color: "text-orange-500",
          permissionName: PERMISSIONS.PROMOTE_STUDENT
        }
      ]
    },
    {
      title: "Academics",
      items: [
        {
          label: "Attendance",
          route: "/attendance",
          icon: UserCheck,
          color: "text-purple-500",
          permissionName: PERMISSIONS.ATTENDANCE
        },
        {
          label: "Update Marks",
          route: "/fillmarks",
          icon: FileEdit,
          color: "text-rose-500",
          permissionName: PERMISSIONS.FILL_MARKS
        },
        {
          label: "Show Marks",
          route: "/show_marks",
          icon: BarChart3,
          color: "text-pink-500",
          permissionName: PERMISSIONS.SHOW_MARKS
        }
      ]
    },
    {
      title: "Administration",
      items: [
        {
          label: "ID Cards",
          route: "/idcard",
          icon: Contact,
          color: "text-cyan-500",
          permissionName: PERMISSIONS.IDCARD
        },
        {
          label: "Staff Module",
          route: "/show_staff",
          icon: UserCog,
          color: "text-amber-500",
          permissionName: PERMISSIONS.SHOW_STAFF
        },
        {
          label: "Staff Attendance",
          route: "/staff_attendance",
          icon: CalendarCheck,
          color: "text-emerald-500",
          permissionNames: [
            PERMISSIONS.VIEW_OWN_STAFF_ATTENDANCE,
            PERMISSIONS.VIEW_ALL_STAFF_ATTENDANCE
          ]
        }
      ]
    },
    {
      title: "Examination",
      items: [
        {
          label: "Question Papers",
          route: "/question-papers",
          icon: FileText,
          color: "text-sky-500",
          permissionName: PERMISSIONS.CREATE_PAPER
        },
        {
          label: "Admit & Scheme",
          route: "/admit_and_scheme",
          icon: Ticket,
          color: "text-violet-500",
          permissionName: PERMISSIONS.ADMIT_CARD
        }
      ]
    },
    // {
    //   title: "Setup",
    //   items: [
    //     {
    //       label: "Setup",
    //       route: "/setup",
    //       icon: Settings,
    //       color: "text-slate-500",
    //       permissionName: PERMISSIONS.SCHOOL_SETUP
    //     }
    //   ]
    // }
  ];

  return (
    <>
      <NavBar
        setSidebarOpen={setSidebarOpen}
      />

      <div className="flex h-screen">

        <Sidebar
          isSidebarOpen={isSidebarOpen}
          setSidebarOpen={setSidebarOpen}
          menuSections={menuSections}
        />

        <div className="main-content flex-1 overflow-auto">
          <Outlet />
        </div>
      </div>
    </>
  );
}

export default Layout
