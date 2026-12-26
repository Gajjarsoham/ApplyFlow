import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Toaster } from "react-hot-toast";
import { GoogleOAuthProvider } from "@react-oauth/google";
import Auth from "./Auth";
import Dashboard from "./Dashboard";
import { api } from "./api";
import "./styles.css";

const googleId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
function App() {
  const [user, setUser] = useState(undefined);
  useEffect(() => {
    const out = () => {
      localStorage.removeItem("user");
      setUser(null);
    };
    window.addEventListener("signed-out", out);
    api("/auth/me")
      .then((r) => setUser(r.user))
      .catch(() => setUser(null));
    return () => window.removeEventListener("signed-out", out);
  }, []);
  const signIn = (u) => {
    localStorage.setItem("user", JSON.stringify(u));
    setUser(u);
  };
  if (user === undefined) return <p className="loading">Loading…</p>;
  return user ? (
    <Dashboard user={user} />
  ) : (
    <Auth onSignIn={signIn} google={!!googleId} />
  );
}
const app = (
  <>
    <App />
    <Toaster position="bottom-right" />
  </>
);
createRoot(document.getElementById("root")).render(
  googleId ? (
    <GoogleOAuthProvider clientId={googleId}>{app}</GoogleOAuthProvider>
  ) : (
    app
  ),
);
