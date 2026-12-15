import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import ThemeToggle from "../components/ThemeToggle";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

function Profile() {
  const [profile, setProfile] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const fileInputRef = useRef(null);
  const previewUrlRef = useRef("");

  useEffect(() => {
    let isMounted = true;

    API.get("/profile")
      .then((response) => {
        if (!isMounted) return;
        const user = response.data.user;
        setProfile(user);
        setName(user.name || "");
        setEmail(user.email || "");
      })
      .catch((error) => {
        if (isMounted) {
          setErrorMessage(
            error.response?.data?.message || "Could not load your profile.",
          );
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(
    () => () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    },
    [],
  );

  const currentImageUrl = profile?.profileImage
    ? new URL(profile.profileImage, API.defaults.baseURL).href
    : "";
  const displayedImageUrl = previewUrl || currentImageUrl;

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setErrorMessage("");
    setSuccessMessage("");
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setErrorMessage("Choose a JPG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setErrorMessage("Profile images must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    previewUrlRef.current = URL.createObjectURL(file);
    setPreviewUrl(previewUrlRef.current);
    setImageFile(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setIsSaving(true);

    const profileData = new FormData();
    profileData.append("name", name.trim());
    profileData.append("email", email.trim());
    if (imageFile) profileData.append("profileImage", imageFile);

    try {
      const response = await API.patch("/profile", profileData);
      setProfile(response.data.user);
      setName(response.data.user.name);
      setEmail(response.data.user.email);
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = "";
      setPreviewUrl("");
      setImageFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setSuccessMessage("Your profile has been updated.");
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || "Could not update your profile.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main className="profile-page">
      <section className="profile-card">
        <header className="profile-page-header">
          <div className="profile-page-brand">
            <span className="listify-mark">
              <svg viewBox="0 0 24 24" fill="white" aria-hidden="true">
                <path d="M5 5h5l2 2h7v12H5z" />
              </svg>
            </span>
            <strong>Listify</strong>
          </div>
          <div className="profile-header-actions">
            <ThemeToggle className="theme-toggle-profile" />
            <Link className="profile-back-link" to="/home">← Back to tasks</Link>
          </div>
        </header>

        <div className="profile-heading">
          <p>ACCOUNT SETTINGS</p>
          <h1>Your profile</h1>
          <span>Update your details and profile photo.</span>
        </div>

        {isLoading ? (
          <p className="profile-state-message">Loading profile...</p>
        ) : errorMessage && !profile ? (
          <p className="profile-message profile-error" role="alert">{errorMessage}</p>
        ) : (
          <form className="profile-form" onSubmit={handleSubmit}>
            {errorMessage && <p className="profile-message profile-error" role="alert">{errorMessage}</p>}
            {successMessage && <p className="profile-message profile-success" role="status">{successMessage}</p>}

            <div className="profile-photo-row">
              <div className="profile-photo-preview">
                {displayedImageUrl ? (
                  <img src={displayedImageUrl} alt="Profile" />
                ) : (
                  <span>{name.trim().charAt(0).toUpperCase() || "U"}</span>
                )}
              </div>
              <div className="profile-photo-controls">
                <strong>Profile photo</strong>
                <label className="profile-upload-button" htmlFor="profile-image">
                  Choose image
                </label>
                <input
                  ref={fileInputRef}
                  id="profile-image"
                  className="profile-file-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                />
                <span>JPG, PNG, or WebP · up to 5 MB</span>
              </div>
            </div>

            <label className="profile-field">
              <span>Full name</span>
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={100}
                autoComplete="name"
                required
              />
            </label>

            <label className="profile-field">
              <span>Email address</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
              />
            </label>

            <button className="profile-save-button" type="submit" disabled={isSaving}>
              {isSaving ? "Saving profile..." : "Save changes"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}

export default Profile;
