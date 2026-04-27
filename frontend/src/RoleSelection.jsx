import { useNavigate } from "react-router-dom"

function RoleSelection() {

  const navigate = useNavigate()

  const selectRole = (role) => {
    localStorage.setItem("selectedRole", role)

    if (role === "admin") {
      navigate("/login")
    } else {
      navigate("/signup")
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">

      <div className="bg-white p-10 rounded-2xl shadow-lg w-full max-w-4xl">

        <h1 className="text-2xl font-bold text-center mb-10">
          Select Your Role
        </h1>

        <div className="grid md:grid-cols-2 gap-4 max-w-xl mx-auto">

          {/* Student */}
          <button
            onClick={() => selectRole("student")}
            className="p-8 border rounded-xl hover:bg-indigo-50 transition cursor-pointer"
          >
            🎓
            <h2 className="mt-3 font-semibold">
              Student
            </h2>
          </button>

          {/* Teacher */}
          <button
            onClick={() => selectRole("teacher")}
            className=" cursor-pointer p-8 border rounded-xl hover:bg-indigo-50 transition"
          >
            👨‍🏫
            <h2 className="mt-3 font-semibold">
              Teacher
            </h2>
          </button>
        </div>

      </div>

    </div>
  )
}

export default RoleSelection