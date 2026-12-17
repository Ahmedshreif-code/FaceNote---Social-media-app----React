import { useNavigate } from "react-router-dom";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <main className="min-h-screen w-full bg-white flex items-center justify-center relative overflow-hidden">
{/* Main Background */}
<div className="absolute inset-0 bg-[#91c5d7]">

  {/* Background Pattern */}
  <div
    className="absolute inset-0 opacity-10"
    style={{
      backgroundImage:
        "radial-gradient(white 1px, transparent 1px)",
      backgroundSize: "20px 20px",
    }}
  ></div>

  {/* White Curve - Same as Login */}
  <svg
    className="absolute top-0 right-0 h-full w-28 md:w-48"
    viewBox="0 0 150 520"
    preserveAspectRatio="none"
  >
    <path
      d="M0 0 C120 60 120 150 80 250 C40 350 70 430 150 520 L150 0 Z"
      fill="white"
    />
  </svg>

</div>


      {/* 404 Content */}
      <div className="relative z-10 w-full max-w-3xl mx-4 bg-white rounded-2xl shadow-2xl px-6 py-10 md:px-12 md:py-14 flex flex-col items-center text-center">

        {/* Animated Face */}
        <div className="mb-6 text-[#91c5d7]">
          <svg
            className="face w-40 sm:w-48 md:w-56 h-auto"
            viewBox="0 0 320 380"
            role="img"
            aria-label="404 animated face"
          >
            <g
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="25"
            >
              <g className="face__eyes" transform="translate(0, 112.5)">
                <g transform="translate(15, 0)">
                  <polyline
                    className="face__eye-lid"
                    points="37,0 0,120 75,120"
                  />
                  <polyline
                    className="face__pupil"
                    points="55,120 55,155"
                    strokeDasharray="35 35"
                  />
                </g>

                <g transform="translate(230, 0)">
                  <polyline
                    className="face__eye-lid"
                    points="37,0 0,120 75,120"
                  />
                  <polyline
                    className="face__pupil"
                    points="55,120 55,155"
                    strokeDasharray="35 35"
                  />
                </g>
              </g>

              <rect
                className="face__nose"
                rx="4"
                ry="4"
                x="132.5"
                y="112.5"
                width="55"
                height="155"
              />

              <g
                strokeDasharray="102 102"
                transform="translate(65, 334)"
              >
                <path
                  className="face__mouth-left"
                  d="M 0 30 C 0 30 40 0 95 0"
                  strokeDashoffset="-102"
                />

                <path
                  className="face__mouth-right"
                  d="M 95 0 C 150 0 190 30 190 30"
                  strokeDashoffset="102"
                />
              </g>
            </g>
          </svg>
        </div>

        {/* Error Content */}
        <div className="space-y-4">

          <h2 className="text-2xl md:text-4xl font-bold text-gray-800">
            Oops! Page Not Found
          </h2>

          <p className="text-gray-500 max-w-lg mx-auto leading-relaxed">
            The page you're looking for might have been removed,
            had its name changed, or is temporarily unavailable.
          </p>

        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 mt-8 w-full sm:w-auto">

          <button
            onClick={() => navigate("/")}
            className="btn bg-[#91c5d7] hover:bg-[#79b6cb] text-white border-none px-8"
          >
            <i className="fa-solid fa-house"></i>
            Back To Home
          </button>

          <button
            onClick={() => navigate(-1)}
            className="btn btn-outline border-[#91c5d7] text-[#79b6cb] hover:bg-[#91c5d7] hover:text-white px-8"
          >
            <i className="fa-solid fa-arrow-left"></i>
            Go Back
          </button>

        </div>

        <p className="mt-10 text-sm text-gray-400">
          Error Code: 404 | Page Not Found
        </p>

      </div>
    </main>
  );
}
