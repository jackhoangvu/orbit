import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";
import { getSocialIcon, formatUrl } from "../utils/social";
import { Mail } from "lucide-react";

export default function UserProfile() {
  const { uid } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDoc(doc(db, "users", uid)).then(snap => {
      if (snap.exists()) setProfile(snap.data());
      setLoading(false);
    });
  }, [uid]);

  if (loading) return <div className="profile-loading">Loading Profile...</div>;
  if (!profile) return <div className="profile-loading">User not found.</div>;

  return (
    <div>
      <div className="profile-banner-gradient"></div>

      <div className="profile-content-wrapper">
        <div className="profile-header-row">
          <img
            src={profile.avatarUrl}
            alt="Profile"
            className="profile-avatar-lg"
          />
        </div>

        <div className="profile-text-section">
          <h1 className="profile-username">{profile.username}</h1>
          <p className="profile-bio">
            {profile.bio || "No description provided."}
          </p>
        </div>

        <div className="profile-contact-row">
          {profile.email && (
            <div className="contact-item">
              <Mail size={18} /> {profile.email}
            </div>
          )}
        </div>

        <div className="connect-section">
          <h3 className="connect-header">Connect</h3>
          <div className="connect-grid">
            {profile.links && profile.links.map((link, i) => {
              const { icon, name, color } = getSocialIcon(link);
              return (
                <a
                  key={i}
                  href={link}
                  target="_blank"
                  rel="noreferrer"
                  className="project-card connect-card"
                >
                  <div style={{ color: color }}>{icon}</div>
                  <div>
                    <div className="connect-name">{name}</div>
                    <div className="connect-link-text text-truncate">
                      {formatUrl(link)}
                    </div>
                  </div>
                </a>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
