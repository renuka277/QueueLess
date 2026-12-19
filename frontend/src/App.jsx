
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import TokenMonitoring from "./pages/admin/TokenMonitoring";
import Home from "./pages/Home";
import AdminNotifications from "./pages/admin/AdminNotifications";
import Register from "./pages/auth/Register";
import CustomerLogin from "./pages/auth/CustomerLogin";
import Reports from "./pages/admin/Reports";
import StaffLogin from "./pages/auth/StaffLogin";
import AdminLogin from "./pages/auth/AdminLogin";
import StaffManagement from "./pages/admin/StaffManagement";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminDashboard from "./pages/admin/AdminDashboard";
import CustomerDashboard from "./pages/customer/CustomerDashboard";
import SelectBank from "./pages/customer/SelectBank";
import SelectBranch from "./pages/customer/SelectBranch";
import SelectService from "./pages/customer/SelectService";
import TokenDetails from "./pages/customer/TokenDetails";
import MyTokens from "./pages/customer/MyTokens";
import TokenHistory from "./pages/customer/TokenHistory";
import Notifications from "./pages/customer/Notifications";
import Profile from "./pages/customer/Profile";
import UserManagement from "./pages/admin/UserManagement";
import StaffDashboard from "./pages/staff/StaffDashboard";
import BankManagement from "./pages/admin/BankManagement";
import BranchManagement from "./pages/admin/BranchManagement";
import BankingServices from "./pages/admin/BankingServices";
import CounterManagement from "./pages/admin/CounterManagement";
import StaffAssignments from "./pages/admin/StaffAssignments";
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />

        <Route path="/customer/login" element={<CustomerLogin />} />
        <Route path="/staff/login" element={<StaffLogin />} />
        <Route path="/admin/login" element={<AdminLogin />} />

        <Route
          path="/customer/dashboard"
          element={
            <ProtectedRoute allowedRoles={["CUSTOMER"]}>
              <CustomerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
  path="/admin/reports"
  element={
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <Reports />
    </ProtectedRoute>
  }
/>
<Route
  path="/admin/tokens"
  element={
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <TokenMonitoring />
    </ProtectedRoute>
  }
/>
<Route
  path="/admin/notifications"
  element={
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <AdminNotifications />
    </ProtectedRoute>
  }
/>
        <Route
          path="/customer/select-bank"
          element={
            <ProtectedRoute allowedRoles={["CUSTOMER"]}>
              <SelectBank />
            </ProtectedRoute>
          }
        />

        <Route
          path="/customer/select-branch"
          element={
            <ProtectedRoute allowedRoles={["CUSTOMER"]}>
              <SelectBranch />
            </ProtectedRoute>
          }
        />

        <Route
          path="/customer/select-service"
          element={
            <ProtectedRoute allowedRoles={["CUSTOMER"]}>
              <SelectService />
            </ProtectedRoute>
          }
        />

        <Route
          path="/customer/token-details"
          element={
            <ProtectedRoute allowedRoles={["CUSTOMER"]}>
              <TokenDetails />
            </ProtectedRoute>
          }
        />

        <Route
          path="/customer/my-tokens"
          element={
            <ProtectedRoute allowedRoles={["CUSTOMER"]}>
              <MyTokens />
            </ProtectedRoute>
          }
        />

        <Route
          path="/customer/history"
          element={
            <ProtectedRoute allowedRoles={["CUSTOMER"]}>
              <TokenHistory />
            </ProtectedRoute>
          }
        />

        <Route
          path="/customer/notifications"
          element={
            <ProtectedRoute allowedRoles={["CUSTOMER"]}>
              <Notifications />
            </ProtectedRoute>
          }
        />

        <Route
          path="/customer/profile"
          element={
            <ProtectedRoute allowedRoles={["CUSTOMER"]}>
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/staff/dashboard"
          element={
            <ProtectedRoute allowedRoles={["STAFF"]}>
              <StaffDashboard />
            </ProtectedRoute>
          }
        />
        <Route
  path="/admin/assignments"
  element={
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <StaffAssignments />
    </ProtectedRoute>
  }
/>
        <Route
  path="/admin/banks"
  element={
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <BankManagement />
    </ProtectedRoute>
  }
/>
        <Route
  path="/admin/staff"
  element={
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <StaffManagement />
    </ProtectedRoute>
  }
/>
        <Route
  path="/admin/users"
  element={
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <UserManagement />
    </ProtectedRoute>
  }
/>
<Route
  path="/admin/branches"
  element={
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <BranchManagement />
    </ProtectedRoute>
  }
/>

<Route
  path="/admin/banks/:bankId/branches"
  element={
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <BranchManagement />
    </ProtectedRoute>
  }
/>
         <Route
  path="/admin/dashboard"
  element={
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <AdminDashboard />
    </ProtectedRoute>
  }
/>
<Route
  path="/admin/services"
  element={
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <BankingServices />
    </ProtectedRoute>
  }
/><Route
  path="/admin/counters"
  element={
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <CounterManagement />
    </ProtectedRoute>
  }
/> 

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
