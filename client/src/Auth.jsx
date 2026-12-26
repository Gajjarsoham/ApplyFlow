import { useState } from "react";
import { motion } from "framer-motion";
import { GoogleLogin } from "@react-oauth/google";
import toast from "react-hot-toast";
import { api, STATUSES, COLORS } from "./api";

export default function Auth({ onSignIn, google }) {
  const [isNew, setNew] = useState(false);
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    const f = Object.fromEntries(new FormData(e.target));
    try {
      if (isNew) await api("/auth/register", "POST", f);
      const r = await api("/auth/login", "POST", {
        identifier: isNew ? f.email : f.identifier,
        password: f.password,
      });
      onSignIn(r.user);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth">
      <section className="hero">
        <h1>Every application, from sent to signed.</h1>
        {STATUSES.slice(0, 5).map((s, i) => (
          <motion.div
            key={s}
            className="step"
            style={{ background: COLORS[s] }}
            initial={{ width: 0 }}
            animate={{ width: `${100 - i * 14}%` }}
            transition={{ delay: i * 0.12, type: "spring", bounce: 0.2 }}
          >
            {s}
          </motion.div>
        ))}
      </section>
      <motion.form layout onSubmit={submit} className="panel">
        <h2>{isNew ? "Create your account" : "Sign in to ApplyFlow"}</h2>
        {isNew ? (
          <>
            <label>
              Name
              <input name="name" required minLength={2} maxLength={50} />
            </label>
            <label>
              Email
              <input name="email" type="email" required />
            </label>
          </>
        ) : (
          <label>
            Name or email
            <input name="identifier" required />
          </label>
        )}
        <label>
          Password
          <input
            name="password"
            type="password"
            required
            minLength={isNew ? 8 : 1}
          />
        </label>
        <button className="primary" disabled={busy}>
          {busy ? "Please wait…" : isNew ? "Create account" : "Sign in"}
        </button>
        {google && (
          <GoogleLogin
            onSuccess={(c) =>
              api("/auth/google", "POST", { idToken: c.credential })
                .then((r) => onSignIn(r.user))
                .catch((e) => toast.error(e.message))
            }
          />
        )}
        <button type="button" className="link" onClick={() => setNew(!isNew)}>
          {isNew ? "I already have an account" : "Create an account"}
        </button>
      </motion.form>
    </main>
  );
}
