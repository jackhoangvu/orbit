import { useState, useEffect } from "react";
import { db } from "../firebase";
import { collection, query, limit, getDocs } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";

export default function Community() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const q = query(collection(db, "users"), limit(20));
    getDocs(q).then(snap => {
      setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
  }, []);

  const filteredUsers = users.filter(u =>
    u.username.toLowerCase().includes(search.toLowerCase()) ||
    (u.bio && u.bio.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div>
      <div className="dashboard-header">
        <h1 className="page-title">Community</h1>
        <div className="search-bar community-search-container">
          <Search size={18} color="var(--text-muted)" />
          <input
            placeholder="Search designers, developers..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="project-grid">
        {filteredUsers.map(user => (
          <div
            key={user.id}
            className="project-card community-card"
            onClick={() => navigate(`/user/${user.id}`)}
          >
            <img
              src={user.avatarUrl}
              alt={user.username}
              className="community-avatar"
            />
            <h3 className="community-username">{user.username}</h3>
            <p className="community-bio">
              {user.bio || "Orbit User"}
            </p>
            <button className="btn btn-primary community-btn">View Profile</button>
          </div>
        ))}
      </div>
    </div>
  );
}
