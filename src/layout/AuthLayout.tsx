
import { Outlet } from "react-router-dom";
import { useState } from "react";
import type { WelcomeData } from "../Types/Auth";

export default function AuthLayout() {

  const [welcome, setWelcome] = useState<WelcomeData>({
    welcome: "Welcome!",
    title: "Join\nOUR\nCOMMUNITY",
    description: "Create your account and get started.",
  });

  return (
    <main className="min-h-screen w-full bg-white flex items-center justify-center">

      {/* Auth Card */}
      <div className="w-full min-h-screen bg-white shadow-xl flex flex-col md:flex-row overflow-hidden">

        {/* Left Section */}
        <div className="w-full md:w-1/2 min-h-50 sm:min-h-57.5 md:min-h-screen bg-[#91c5d7] relative flex items-center px-6 sm:px-8 md:px-10 overflow-hidden">

          {/* Background Pattern */}
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: "radial-gradient(white 1px, transparent 1px)",
              backgroundSize: "20px 20px",
            }}
          />

          {/* White Curve */}
          <svg
            className="absolute top-0 right-0 h-full w-28 lg:w-36 hidden md:block"
            viewBox="0 0 150 650"
            preserveAspectRatio="none"
          >
            <path
              d="M0 0 C120 60 120 180 80 300 C40 430 70 540 150 650 L150 0 Z"
              fill="white"
            />
          </svg>

          {/* Welcome Content */}
          <div className="relative z-10 text-white">

            <p className="text-xl sm:text-2xl mb-2 animate-bounce">
              {welcome.welcome}
            </p>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight whitespace-pre-line">
              {welcome.title}
            </h1>

            {welcome.description && (
              <p className="mt-3 sm:mt-4 text-xs sm:text-sm text-white/80">
                {welcome.description}
              </p>
            )}

          </div>
        </div>

        {/* Right Section */}
        <div className="flex-1 bg-white flex items-center justify-center px-5 sm:px-8 md:px-12 py-8 sm:py-10">

          <div className="w-full max-w-sm">
            <Outlet context={{ setWelcome }} />
          </div>

        </div>

      </div>
    </main>
  );
}
