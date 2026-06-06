import { useState, useEffect } from "react";
import { db } from "../firebase";
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, orderBy, deleteDoc, doc, updateDoc } from "firebase/firestore";
import { useAuth } from "../hooks/useAuth";
import { Plus, Folder, Trash2, Edit2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [formData, setFormData] = useState({ title: "", status: "In Progress" });

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "projects"), where("userId", "==", user.uid), orderBy("createdAt", "desc"));
    return onSnapshot(q, (snap) => setProjects(snap.docs.map(doc => ({ id: doc.id, ...doc.data() }))));
  }, [user]);

  const openCreateModal = () => {
    setEditingProject(null);
    setFormData({ title: "", status: "In Progress" });
    setIsModalOpen(true);
  };

  const openEditModal = (e, project) => {
    e.stopPropagation();
    setEditingProject(project);
    setFormData({ title: project.title, status: project.status });
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    if (editingProject) {
      await updateDoc(doc(db, "projects", editingProject.id), {
        title: formData.title,
        status: formData.status
      });
    } else {
      await addDoc(collection(db, "projects"), {
        title: formData.title,
        status: formData.status,
        userId: user.uid,
        createdAt: serverTimestamp(),
        fileCount: 0
      });
    }
    setIsModalOpen(false);
  };

  const handleDelete = async (e, projectId) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this project? This cannot be undone.")) {
      await deleteDoc(doc(db, "projects", projectId));
    }
  };

  const getStatusClass = (s) => {
    if (s === 'Done') return 'done';
    if (s === 'To-do') return 'todo';
    return 'inprogress';
  };

  return (
    <div>
      <div className="dashboard-header">
        <h1 className="page-title">Dashboard</h1>
        <div className="dashboard-actions">
          <input
            className="input-field dashboard-search-input"
            placeholder="Search..."
            value={search} onChange={(e) => setSearch(e.target.value)}
          />
          <button onClick={openCreateModal} className="btn btn-primary"><Plus size={18} /> New</button>
        </div>
      </div>

      <div className="project-grid">
        {projects.filter(p => p.title.toLowerCase().includes(search.toLowerCase())).map((project) => (
          <div key={project.id} onClick={() => navigate(`/project/${project.id}`)} className="project-card">

            <div className="card-top">
              <div className="folder-icon-wrapper">
                <Folder size={24} />
              </div>

              <div className="card-actions">
                <button onClick={(e) => openEditModal(e, project)} className="btn-icon-only" title="Edit">
                  <Edit2 size={16} />
                </button>
                <button onClick={(e) => handleDelete(e, project.id)} className="btn-icon-only btn-danger" title="Delete">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <h3 className="project-title text-truncate">{project.title}</h3>

            <div className="card-footer">
              <span className={`status-badge ${getStatusClass(project.status)}`}>{project.status}</span>
              <span className="file-count">{project.fileCount || 0} files</span>
            </div>

          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <form onClick={(e) => e.stopPropagation()} onSubmit={handleSave} className="modal-content">
            <h2 className="modal-header">
              {editingProject ? "Edit Project" : "New Project"}
            </h2>

            <label className="modal-label">Title</label>
            <input
              className="input-field"
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
              autoFocus
            />

            <label className="modal-label">Status</label>
            <select
              className="select-field"
              value={formData.status}
              onChange={e => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="To-do">To-do</option>
              <option value="In Progress">In Progress</option>
              <option value="Done">Done</option>
            </select>

            <div className="modal-footer">
              <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-ghost">Cancel</button>
              <button type="submit" className="btn btn-primary">{editingProject ? "Save Changes" : "Create"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
