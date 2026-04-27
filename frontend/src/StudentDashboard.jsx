import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./StudentDashboard.css";


const BASE = "http://localhost/ExamSphere/backend";

 
// this block is active in the recent results card, depedning in your score range it will display a different color 
function scoreStyle(score) {
  if (score >= 85) return { color: "#34d399", bg: "rgba(52,211,153,0.12)"  };
  if (score >= 60) return { color: "#fbbf24", bg: "rgba(251,191,36,0.12)"  };
  return                  { color: "#f87171", bg: "rgba(248,113,113,0.12)" };
}

// The sidebar
function Sidebar({active, setActive}){
    const mainItems=[
    {label: "Dashnoard", path:"/dashboard"},
    {label: "Available exams", path:"/exams"},
    {label: "My results", path:"/results"},
    {label: "Schedule",  path:"/schedule"},

    ]

    const accountItems = [
    {label: "Profile",  path:"/profile"},
    {label: "Settings",  path:"/settings"},
  ];

  return (
    <aside className ="es-sidebar">
      <div className ="es-logo">
          <span className ="es-logo-name">ExamSphere</span>
      </div>
 
      <nav className ="es-nav">
        <div  className ="es-nav-label">Main</div>
        {mainItems.map(item => (
          <Link
            key ={item.label}
            className ={`es-nav-item${active === item.label ? " active" : ""}`}
            onClick ={() => setActive(item.label)}
          >
            <span>{item.icon}</span>{item.label}
          </Link>
        ))}
 
        <div className ="es-nav-label">Account</div>
        {accountItems.map(item => (
          <Link
            key ={item.label}
            className ={`es-nav-item${active === item.label ? " active" : ""}`}
            onClick ={() => setActive(item.label)}
          >
            <span>{item.icon}</span>{item.label}
          </Link>
        ))}
      </nav>
 
      <div className ="es-sidebar-bottom">
        <Link className ="es-nav-item logout">
          <span></span>Logout
        </Link>
      </div>
    </aside>
  );

}

//the header section
//this section receives the students name frtom the database
function Header({ search, setSearch, studentName }) {
  const initials = studentName //depending on the student name stores it in the initials variable
    ? studentName.split(" ").map(n => n[0]).join("").toUpperCase() //if the name exists in the database it will take the first two initials and put them as the image for the profile
    : "?"; // this is the default if no name exists(not connected with database)
 
  return (
    <header className="es-header">
      <span className="es-header-title">Student Dashboard</span>
      <div className="es-search">
        <span style={{ color: "var(--text-muted)", fontSize: 15 }}></span>
        <input
          type="text"
          placeholder="Search exam"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>
      <div className="es-avatar" title= {studentName}>{initials}</div>
    </header>
  );
}

//statistic cards section
function StatCards({ upcoming, completed, avgScore, loading }) { //the stats that will be displayed on the dashboard
  const cards = [
    {label:"Upcoming Exams",value: upcoming,  icon: "🔜", iconBg:"rgba(255, 255, 255, 0.15)",  delay: "0s"},
    {label:"Completed Exams",value: completed, icon: "✅", iconBg:"rgba(255, 255, 255, 0.15)",  delay: "0.05s"},
    {label:"Average Score",value: avgScore,  icon: "📊", iconBg:"rgba(255, 255, 255, 0.15)",  delay: "0.10s", suffix: "%"},
  ];
 
  return (
    <div className="es-stats">
      {cards.map(c => (
        <div key={c.label} className="es-stat-card" style={{ animationDelay: c.delay }}>
      <div className="es-stat-icon" style={{ background: c.iconBg }}>{c.icon}</div>
          <div>
           <div className="es-stat-label">{c.label}</div>
          <div className="es-stat-value">
              {loading ? "—" : c.value}
              {!loading && c.suffix && <span>{c.suffix}</span>}
       </div>
          </div>
        </div>
      ))}
    </div>
  );
}

//available exams table section
function AvailableExamsTable({ exams, loading, search }) {
  const filtered = exams.filter(e =>
   e.title.toLowerCase().includes(search.toLowerCase()) ||
    (e.subject || "").toLowerCase().includes(search.toLowerCase())
  ); // this section acts like a filter for the search bar, depending on what the student types is the exam that will appear

return (
    <div className="es-card">
      <div className="es-card-header">
        <span className="es-card-title">Your available Exams</span>
          <button className="es-view-all">view All</button>
      </div>
 
      {loading ? (
        <div className="es-loading"><div className="es-spinner" /> Loading exams</div>
      ) : filtered.length === 0 ? (
        <div className="es-empty">Their are no available exams found.</div>
      ) : (
        <table className="es-table">
          <thead>
            <tr> 
              <th>Exam Title</th>
              <th>Subject</th>
              <th>Date</th>
              <th>Time</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(exam => (
              <tr key={exam.exam_id}>
                <td className="es-exam-name">{exam.title}</td>
                <td>
                  <span
                     className="es-subject-badge" //gives each subject a different color
             style={{
                      color: subStyle(exam.subject).color,
                   background: subStyle(exam.subject).bg,
                 }}
                  >
                    {exam.subject || "General"}
                  </span>
                </td>
                <td className="es-date">{exam.date}</td>
                 <td className="es-date">{exam.time}</td>
                <td>
                  <button
                 className="es-btn-start"
                    onClick={() => alert(`Starting: ${exam.title}`)}
                  >
                    Start
              </button>
          </td>
             </tr>
            ))}
          </tbody>
          </table>
      )}
    </div>
  );
}

//recent results table section
function RecentResults({ results, loading }) {
  return (
    <div className="es-card" style={{ animationDelay: "0.27s" }}>
      <div className="es-card-header">
        <span className="es-card-title">Recent Results</span>
        <button className="es-view-all">view All</button>
      </div>
 
      {loading ? (
        <div className="es-loading"><div className="es-spinner" /></div>
      ) : results.length === 0 ? (
        <div className="es-empty">No results out yet.</div>
      ) : (
        results.map((r, i) => {
          const s = scoreStyle(Number(r.score));
          return (
            <div key={i} className="es-result-item">
              <div style={{ flex: 1 }}>
                <div className="es-result-name">{r.name}</div>
                <div className="es-result-date">{r.date}</div>
              </div>
              <span
                className="es-score-badge"
                style={{ color: s.color, background: s.bg }}
              >
                {r.score}%
              </span>
            </div>
          );
        })
      )}
    </div>
  );
}

//all exams table section
function AllExamsTable({ exams, loading }) {
  const statusStyle = status =>
    status === "published"
      ? { color: "#34d399", bg: "rgba(52,211,153,0.12)" }
      : { color: "#fbbf24", bg: "rgba(251,191,36,0.12)" };
 
  return (
    <div className="es-card" style={{ animationDelay: "0.3s" }}>
      <div className="es-card-header">
        <span className="es-card-title">All Exams</span>
          <button className="es-view-all">View All</button>
      </div>
 
      {loading ? (
        <div className="es-loading"><div className="es-spinner" /> Loading...</div>
      ) : exams.length === 0 ? (
        <div className="es-empty">No exams available at the moment.</div>
      ) : (
        <table className="es-table">
          <thead>
            <tr>
              <th>Exam Title</th>
              <th>Date</th>
              <th>Students</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {exams.map(exam => {
              const s = statusStyle(exam.status);
              return (
                <tr key={exam.exam_id}>
                  <td className="es-exam-name">{exam.title}</td>
                  <td className="es-date">{exam.date}</td>
                  <td className="es-date">{exam.students}</td>
                  <td>
                    <span
                      className="es-status"
                      style={{ color: s.color, background: s.bg }}
                    >
                      {exam.status.charAt(0).toUpperCase() + exam.status.slice(1)}
                    </span>
                  </td>
                  <td><button className="es-dots">•••</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

//main
export default function StudentDashboard() {
  const [activeNav,    setActiveNav]    = useState("Dashboard");
  const [search,       setSearch]       = useState("");

  const [upcoming,     setUpcoming]     = useState(0);
  const [completed,    setCompleted]    = useState(0);
  const [avgScore,     setAvgScore]     = useState(0);
  const [statsLoading, setStatsLoading] = useState(true);

  const [availExams,   setAvailExams]   = useState([]);
  const [examsLoading, setExamsLoading] = useState(true);

  const [results,      setResults]      = useState([]);
  const [resLoading,   setResLoading]   = useState(true);

  const [allExams,     setAllExams]     = useState([]);
  const [allLoading,   setAllLoading]   = useState(true);

  // fetches data from the different tables that will store the different stats
  useEffect(() => {
    fetch(`${BASE}/get_stats.php`)
      .then(r => r.json())
      .then(data => {
        setUpcoming(data.upcoming);
        setCompleted(data.completed);
        setAvgScore(data.avg_score);
      })
      .catch(() => {})
      .finally(() => setStatsLoading(false));
      //fetches exam data
    fetch(`${BASE}/get_exams.php`)
      .then(r => r.json())
      .then(data => setAvailExams(data))
      .catch(() => {})
      .finally(() => setExamsLoading(false));
      //fetches the results
    fetch(`${BASE}/get_results.php`)
      .then(r => r.json())
      .then(data => setResults(data))
      .catch(() => {})
      .finally(() => setResLoading(false));
      //fetches all the exams
    fetch(`${BASE}/get_all_exams.php`)
      .then(r => r.json())
      .then(data => setAllExams(data))
      .catch(() => {})
      .finally(() => setAllLoading(false));
      //all the fetch statements are collected using the 4 get files in the backend folder
  }, []);

  return (
    <div className="es-layout">
      <Sidebar active={activeNav} setActive={setActiveNav} />

      <div className="es-main">
        <Header search={search} setSearch={setSearch} studentName="Student" />

        <div className="es-content">
          <StatCards
            upcoming={upcoming}
            completed={completed}
            avgScore={avgScore}
            loading={statsLoading}
          />

          <div className="es-grid">
            <AvailableExamsTable exams={availExams} loading={examsLoading} search={search} />
            <RecentResults results={results} loading={resLoading} />
          </div>

          <AllExamsTable exams={allExams} loading={allLoading} />
        </div>
      </div>
    </div>
  );
}

