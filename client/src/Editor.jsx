import { useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { api, STATUSES, TYPES } from "./api";

export default function Editor({ item, onClose, onSaved }) {
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const id = item._id;
  async function run(request, message) {
    setBusy(true);
    try {
      await request();
      toast.success(message);
      onSaved();
    } catch (e) {
      toast.error(e.message);
      setBusy(false);
    }
  }
  function save(e) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    // The API rejects empty dates and job type; empty text is allowed when editing.
    for (const k of Object.keys(body))
      if (
        !body[k] &&
        (!id || ["jobType", "applicationDate", "nextFollowUpDate"].includes(k))
      )
        delete body[k];
    run(
      () =>
        api(
          id ? `/applications/${id}` : "/applications",
          id ? "PATCH" : "POST",
          body,
        ),
      id ? "Changes saved" : "Application added",
    );
  }
  const input = (name, label, props) => (
    <label>
      {label}
      <input
        name={name}
        defaultValue={
          (props?.type === "date" ? item[name]?.slice(0, 10) : item[name]) || ""
        }
        {...props}
      />
    </label>
  );
  return (
    <motion.div
      className="backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.form
        className="drawer"
        onSubmit={save}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.key === "Escape" && onClose()}
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 30, stiffness: 260 }}
      >
        <h2>{id ? "Edit application" : "Add application"}</h2>
        {input("company", "Company", {
          required: true,
          autoFocus: true,
          maxLength: 150,
        })}
        {input("jobTitle", "Job title", { required: true, maxLength: 150 })}
        <label>
          Status
          <select name="status" defaultValue={item.status || "applied"}>
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Job type
          <select name="jobType" defaultValue={item.jobType || ""}>
            <option value="">Not set</option>
            {TYPES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        {input("location", "Location", { maxLength: 150 })}
        {input("jobUrl", "Job link", { type: "url" })}
        {input("applicationDate", "Applied on", { type: "date" })}
        {input("nextFollowUpDate", "Follow up on", { type: "date" })}
        <label>
          Notes
          <textarea
            name="notes"
            rows={4}
            maxLength={5000}
            defaultValue={item.notes || ""}
          />
        </label>
        <button className="primary" disabled={busy}>
          {id ? "Save changes" : "Add application"}
        </button>
        <button type="button" onClick={onClose}>
          Cancel
        </button>
        {id && (
          <button
            type="button"
            className="danger"
            disabled={busy}
            onClick={() =>
              confirming
                ? run(
                    () => api(`/applications/${id}`, "DELETE"),
                    "Application deleted",
                  )
                : setConfirming(true)
            }
          >
            {confirming ? "Confirm delete" : "Delete"}
          </button>
        )}
      </motion.form>
    </motion.div>
  );
}
