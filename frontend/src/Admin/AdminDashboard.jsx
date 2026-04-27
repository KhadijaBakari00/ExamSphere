function AdminDashboard() {
  const stats = [
    { title: "Total Students", value: 0, note: "+0 this week", icon: "👨‍🎓" },
    { title: "Total Teachers", value: 0, note: "0 pending approval", icon: "👩‍🏫" },
    { title: "Total Exams", value: 0, note: "0 active exams", icon: "📝" },
    { title: "Total Subjects", value: 0, note: "Across all classes", icon: "📚" },
  ];

  const users = [
    { name: "Name", role: "Student", joined: "15 Apr 2026", status: "New" },
    { name: "Name", role: "Student", joined: "14 Apr 2026", status: "New" },
    { name: "Name", role: "Teacher", joined: "01 Mar 2026", status: "Active" },
    { name: "Name", role: "Student", joined: "10 Apr 2026", status: "Pending" },
  ];

  const exams = [
    { title: " ", subject: "  ", date: "  ", status: "Active" },
    { title: "  ", subject: "  ", date: "  ", status: "Scheduled" },
    { title: "  ", subject: "  ", date: "25 Apr 2026", status: "Draft" },
  ];

  const logs = [
    "Teacher created......",
    "Student Ayse __________",
    "New teacher account approved",
    "System backup completed successfully",
  ];

  const getStatusStyle = (status) => {
    if (status === "Active") return "bg-green-100 text-green-700";
    if (status === "Pending") return "bg-yellow-100 text-yellow-700";
    if (status === "Scheduled") return "bg-purple-100 text-purple-700";
    if (status === "Draft") return "bg-gray-100 text-gray-700";
    return "bg-blue-100 text-blue-700";
  };

  return (
    <div className="flex-1 min-h-screen bg-slate-100">
      <div className="p-6 lg:p-8 space-y-8">

        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Admin Dashboard</h1>
            <p className="text-sm text-slate-500 mt-1">
              Overview of users, exams, results, and system activity.
            </p>
          </div>

          {/*<div className="flex gap-3">
            <button className="px-4 py-2 bg-white text-slate-700 rounded-lg shadow-sm border hover:bg-slate-50">
              Export Report
            </button>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow-sm hover:bg-blue-700">
              Create User
            </button>
          </div> */}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
          {stats.map((item, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">{item.title}</p>
                  <h2 className="text-3xl font-bold text-slate-800 mt-2">{item.value}</h2>
                </div>

                <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-xl">
                  {item.icon}
                </div>
              </div>

              <p className="text-xs text-slate-400 mt-4">{item.note}</p>
            </div>
          ))}
        </div>

        {/* Quick Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <p className="text-sm text-slate-500">Today&apos;s Submissions</p>
            <h2 className="text-3xl font-bold text-slate-800 mt-2">0</h2>
            <p className="text-xs text-green-600 mt-2">18% higher than yesterday</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <p className="text-sm text-slate-500">Average Score</p>
            <h2 className="text-3xl font-bold text-slate-800 mt-2">0%</h2>
            <p className="text-xs text-slate-400 mt-2">Across all completed exams</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <p className="text-sm text-slate-500">Security Alerts</p>
            <h2 className="text-3xl font-bold text-red-500 mt-2">2</h2>
            <p className="text-xs text-red-500 mt-2">Unusual login attempts detected</p>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

          {/* Recent Users */}
          <div className="xl:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-slate-800">Recent Users</h2>
              <button className="text-sm text-blue-600 hover:underline">View all</button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-xs uppercase text-slate-400 border-b">
                    <th className="py-3">Name</th>
                    <th>Role</th>
                    <th>Joined</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {users.map((user, index) => (
                    <tr key={index} className="border-b last:border-none hover:bg-slate-50">
                      <td className="py-4 font-medium text-slate-700">{user.name}</td>
                      <td className="text-slate-500">{user.role}</td>
                      <td className="text-slate-500">{user.joined}</td>
                      <td>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(user.status)}`}>
                          {user.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Activity Logs */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <h2 className="text-lg font-semibold text-slate-800 mb-5">Activity Logs</h2>

            <ul className="space-y-4">
              {logs.map((log, index) => (
                <li key={index} className="flex gap-3">
                  <span className="w-2 h-2 rounded-full bg-blue-600 mt-2"></span>
                  <p className="text-sm text-slate-600">{log}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Recent Exams */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-slate-800">Recent Exams</h2>
            <button className="text-sm text-blue-600 hover:underline">Manage exams</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {exams.map((exam, index) => (
              <div key={index} className="border rounded-xl p-4 hover:shadow-sm transition">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-slate-800">{exam.title}</h3>
                    <p className="text-sm text-slate-500 mt-1">{exam.subject}</p>
                  </div>

                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(exam.status)}`}>
                    {exam.status}
                  </span>
                </div>

                <p className="text-sm text-slate-400 mt-4">{exam.date}</p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

export default AdminDashboard;