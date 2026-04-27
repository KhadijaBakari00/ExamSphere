function AdminDashboard() {

  // Sample Data (later from database)
  const users = [
    { name: "Ayse Sari", role: "Student", joined: "15 Apr 2026", status: "New" },
    { name: "Mehmet Kaya", role: "Student", joined: "14 Apr 2026", status: "New" },
    { name: "Dr. Zeynep Yilmaz", role: "Teacher", joined: "01 Mar 2026", status: "Active" },
    { name: "Fatma Demir", role: "Student", joined: "10 Apr 2026", status: "Pending" }
  ]

  const exams = [
    { title: "Math Midterm", subject: "Mathematics", date: "20 Apr 2026" },
    { title: "Physics Quiz", subject: "Physics", date: "22 Apr 2026" },
    { title: "Chemistry Test", subject: "Chemistry", date: "25 Apr 2026" }
  ]

  const logs = [
    "Teacher created 'Physics Quiz'",
    "Student Ayse completed Math exam",
    "New teacher account approved",
    "System backup completed"
  ]

  return (
    <div className="flex-1 bg-gray-100 min-h-screen">
      <div className="p-8 space-y-8">

        {/* Dashboard Title */}
        <h1 className="text-2xl font-semibold">
          Dashboard
        </h1>

        {/* Dashboard Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-xl shadow">
            <p className="text-gray-500 text-sm">Total Students</p>
            <h2 className="text-3xl font-bold mt-2">0</h2>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <p className="text-gray-500 text-sm">Total Teachers</p>
            <h2 className="text-3xl font-bold mt-2">0</h2>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <p className="text-gray-500 text-sm">Total Exams</p>
            <h2 className="text-3xl font-bold mt-2">0</h2>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <p className="text-gray-500 text-sm">Total Subjects</p>
            <h2 className="text-3xl font-bold mt-2">0</h2>
          </div>
        </div>

        {/* Recent Users Table */}
        <div className="bg-white p-6 rounded-xl shadow">
          <h2 className="text-lg font-semibold mb-4">Recent Users</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b">
                <tr className="text-gray-600 text-sm">
                  <th className="py-3">Name</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user, index) => (
                  <tr key={index} className="border-b hover:bg-gray-50">
                    <td className="py-3 font-medium">{user.name}</td>
                    <td>{user.role}</td>
                    <td>{user.joined}</td>
                    <td>
                      <span className={`px-3 py-1 text-xs rounded-full 
                        ${user.status === "Active"
                          ? "bg-green-100 text-green-600"
                          : user.status === "Pending"
                          ? "bg-yellow-100 text-yellow-600"
                          : "bg-blue-100 text-blue-600"
                        }`}>
                        {user.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Exams */}
          <div className="bg-white p-6 rounded-xl shadow">
            <h2 className="text-lg font-semibold mb-4">Recent Exams</h2>
            <ul className="space-y-3">
              {exams.map((exam, index) => (
                <li key={index} className="flex justify-between border-b pb-2">
                  <div>
                    <p className="font-medium">{exam.title}</p>
                    <p className="text-sm text-gray-500">{exam.subject}</p>
                  </div>
                  <span className="text-sm text-gray-500">{exam.date}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Activity Logs */}
          <div className="bg-white p-6 rounded-xl shadow">
            <h2 className="text-lg font-semibold mb-4">Activity Logs</h2>
            <ul className="space-y-3">
              {logs.map((log, index) => (
                <li key={index} className="text-sm text-gray-600 border-b pb-2">
                  {log}
                </li>
              ))}
            </ul>
          </div>
        </div>

      </div>
    </div>
  )
}

export default AdminDashboard