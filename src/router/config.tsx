
import type { RouteObject } from "react-router-dom";
import NotFound from "../pages/NotFound";
import Home from "../pages/home/page";
import SignupPage from "../pages/auth/signup";
import LoginPage from "../pages/auth/login";
import DashboardPage from "../pages/dashboard/page";
import PropertiesPage from "../pages/properties/page";

const routes: RouteObject[] = [
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/signup",
    element: <SignupPage />,
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/dashboard",
    element: <DashboardPage />,
  },
  {
    path: "/properties",
    element: <PropertiesPage />,
  },
  {
    path: "*",
    element: <NotFound />,
  },
];

export default routes;
