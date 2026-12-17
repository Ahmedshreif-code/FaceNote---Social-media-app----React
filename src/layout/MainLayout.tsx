import { Outlet } from "react-router-dom";
import Navbar from "../Components/Navbar";

export default function MainLayout() {
  return <>
    <Navbar/>
    <main className="pt-4 bg-gray-100 min-h-screen">
        <Outlet/>
    </main>
  </>;
}
