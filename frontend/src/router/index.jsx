import { createBrowserRouter } from "react-router-dom";
import Home from "../pages/Home";
import Register from "../pages/Register";
import Login from "../pages/Login";
import Layout from "../Layout/Layout";
import AdminDash from "../pages/AdminDash";
import ChauffDash from "../pages/ChauffDash";
import TechDash from "../pages/TechDash";
export const router = createBrowserRouter([
    {
        element: <Layout/>,
        children:[
 {
        path: "/",
        element: <Home/>
    },
     {
        path: "/login",
        element: <Login/>
    },
     {
        path: "/register",
        element: <Register/>
    },
    {
        path: "*",
        element: <p>Not found </p>
    },
   
    
    
    
        ]
    },
     {
        path: '/admin/dashboard',
        element: <AdminDash/>
    },
       {
        path: '/chauffeur/dashboard',
        element: <ChauffDash/>
    },
       {
        path: '/technician/dashboard',
        element: <TechDash/>
    },
   
])
