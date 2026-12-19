import { Navigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

function ProtectedRoute({ allowedRoles, children }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    const roleHome = {
      CUSTOMER: "/customer/dashboard",
      STAFF: "/staff/dashboard",
      ADMIN: "/admin/dashboard",
    };

    return <Navigate to={roleHome[user.role] || "/"} replace />;
  }

  return children;
}

export default ProtectedRoute;