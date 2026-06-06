import { useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import { db, storage } from "../firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { Save, User, Link as LinkIcon, Image as ImageIcon, Loader2 } from "lucide-react";

export default function Settings() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    bio: "",
    avatarUrl: "",
    links: [""]
  });

  useEffect(() => {
    if (user) {
      getDoc(doc(db, "users", user.uid)).then(snap => {
        if (snap.exists()) {
          const data = snap.data();
          setFormData({
            username: data.username || user.displayName,
            bio: data.bio || "",
            avatarUrl: data.avatarUrl || user.photoURL,
            links: data.links?.length ? data.links : [""]
          });
        } else {
          setFormData(prev => ({ ...prev, username: user.displayName, avatarUrl: user.photoURL }));
        }
      });
    }
  }, [user]);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    try {
      const storageRef = ref(storage, `avatars/${user.uid}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      setFormData(prev => ({ ...prev, avatarUrl: url }));
    } catch (err) {
      alert(`Error uploading image, ${err}`);
    } finally {
      setLoading(false);
    }
  };

  const handleLinkChange = (index, value) => {
    const newLinks = [...formData.links];
    newLinks[index] = value;
    setFormData({ ...formData, links: newLinks });
  };

  const addLinkField = () => {
    setFormData({ ...formData, links: [...formData.links, ""] });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const cleanLinks = formData.links.filter(l => l.trim() !== "");
      await setDoc(doc(db, "users", user.uid), {
        username: formData.username,
        bio: formData.bio,
        avatarUrl: formData.avatarUrl,
        links: cleanLinks,
        email: user.email,
        searchKey: formData.username.toLowerCase()
      }, { merge: true });
      alert("Profile Updated!");
    } catch (err) {
      console.error(err);
      alert("Failed to save profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="page-title">Edit Profile</h1>
      <p className="page-subtitle">Customize how others see you on Orbit.</p>

      <div className="settings-layout">
        <div className="project-card avatar-section">
          <img
            src={formData.avatarUrl}
            alt="Avatar"
            className="avatar-preview"
          />
          <div className="avatar-actions">
            <label className="btn btn-ghost btn-upload">
              <ImageIcon size={18} /> Change Photo
              <input type="file" hidden onChange={handleAvatarUpload} accept="image/*" />
            </label>
          </div>
        </div>

        <form onSubmit={handleSave} className="project-card">
          <label className="input-label">Display Name</label>
          <div className="input-group-icon">
            <User size={18} className="icon-absolute" />
            <input
              className="input-field input-indent"
              value={formData.username}
              onChange={e => setFormData({ ...formData, username: e.target.value })}
              required
            />
          </div>

          <label className="input-label">Bio / Description</label>
          <textarea
            className="input-field bio-textarea"
            value={formData.bio}
            onChange={e => setFormData({ ...formData, bio: e.target.value })}
            placeholder="Tell us about yourself..."
          />

          <label className="label-spacing">Social Links</label>
          {formData.links.map((link, index) => (
            <div key={index} className="social-row">
              <LinkIcon size={18} className="social-icon-static" />
              <input
                className="input-field input-no-margin"
                placeholder="https://github.com/..."
                value={link}
                onChange={e => handleLinkChange(index, e.target.value)}
              />
            </div>
          ))}
          <button type="button" onClick={addLinkField} className="btn-ghost btn-add-link">+ Add another link</button>

          <div className="settings-footer">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
