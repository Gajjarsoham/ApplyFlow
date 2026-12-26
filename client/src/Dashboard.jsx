import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Plus, Search, LogOut, CalendarClock } from "lucide-react";
import toast from "react-hot-toast";
import Editor from "./Editor";
import { api, allApplications, STATUSES, TYPES, COLORS } from "./api";

export default function Dashboard({ user }) {
  const [items, setItems] = useState(null);
  const [stats, setStats] = useState(null);
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const [editing, setEditing] = useState(null);

  const load = useCallback(async () => {
    try {
      const [list, s] = await Promise.all([
        allApplications(),
        api("/applications/stats"),
      ]);
      setItems(list);
      setStats(s.data);
    } catch (e) {
      toast.error(e.message);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  async function move({ draggableId, destination, source }) {
    if (!destination || destination.droppableId === source.droppableId) return;
    const status = destination.droppableId;
    setItems((list) =>
      list.map((a) => (a._id === draggableId ? { ...a, status } : a)),
    );
    try {
      await api(`/applications/${draggableId}`, "PATCH", { status });
      toast.success(`Moved to ${status}`);
    } catch (e) {
      toast.error(e.message);
    }
    load();
  }
  const logout = () =>
    api("/auth/logout", "POST")
      .then(() => window.dispatchEvent(new Event("signed-out")))
      .catch((e) => toast.error(e.message));

  const shown = (items || []).filter(
    (a) =>
      (!type || a.jobType === type) &&
      `${a.company} ${a.jobTitle} ${a.location || ""}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="app">
        <header>
          <strong className="logo">ApplyFlow</strong>
          <span className="who">{user.name}</span>
          <button onClick={logout}>
            <LogOut size={16} /> Sign out
          </button>
          <button className="primary" onClick={() => setEditing({})}>
            <Plus size={16} /> Add application
          </button>
        </header>

        {stats && (
          <section className="overview">
            <div className="panel">
              <h2>{stats.totalApplications} applications</h2>
              <p>
                {stats.interviewCount} at interview, {stats.offerCount} with
                offers, {stats.acceptanceRate}% accepted
              </p>
              <div className="pipeline">
                {STATUSES.map((s) => (
                  <motion.div
                    key={s}
                    title={`${s}: ${stats.statusCounts[s]}`}
                    style={{ background: COLORS[s] }}
                    animate={{ flexGrow: stats.statusCounts[s] }}
                  />
                ))}
              </div>
            </div>
            <div className="panel chart">
              <h3>Added per month</h3>
              <ResponsiveContainer width="100%" height={120}>
                <BarChart data={stats.applicationsOverTime}>
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis allowDecimals={false} width={28} fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#3855e8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        )}

        <div className="filters">
          <label className="search">
            <Search size={16} />
            <input
              aria-label="Search"
              placeholder="Search company, role or city"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <select
            aria-label="Job type"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="">All job types</option>
            {TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>

        {!items ? (
          <p className="loading">Loading applications…</p>
        ) : (
          <DragDropContext onDragEnd={move}>
            <div className="board">
              {STATUSES.map((status) => {
                const column = shown.filter((a) => a.status === status);
                return (
                  <Droppable droppableId={status} key={status}>
                    {(drop, snap) => (
                      <div
                        className={`column ${snap.isDraggingOver ? "over" : ""}`}
                        style={{ "--c": COLORS[status] }}
                        ref={drop.innerRef}
                        {...drop.droppableProps}
                      >
                        <h3>
                          {status} <span>{column.length}</span>
                        </h3>
                        {column.map((a, i) => (
                          <Draggable
                            key={a._id}
                            draggableId={a._id}
                            index={i}
                            disableInteractiveElementBlocking
                          >
                            {(drag) => (
                              <div
                                ref={drag.innerRef}
                                {...drag.draggableProps}
                                {...drag.dragHandleProps}
                              >
                                <motion.button
                                  className="card"
                                  initial={{ opacity: 0, scale: 0.95 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  onClick={() => setEditing(a)}
                                >
                                  <b>{a.company}</b>
                                  <span>{a.jobTitle}</span>
                                  {a.location && <small>{a.location}</small>}
                                  {a.nextFollowUpDate && (
                                    <small>
                                      <CalendarClock size={13} /> Follow up{" "}
                                      {a.nextFollowUpDate.slice(0, 10)}
                                    </small>
                                  )}
                                </motion.button>
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {drop.placeholder}
                        {!column.length && (
                          <p className="empty">Drop a card here</p>
                        )}
                      </div>
                    )}
                  </Droppable>
                );
              })}
            </div>
          </DragDropContext>
        )}

        <AnimatePresence>
          {editing && (
            <Editor
              item={editing}
              onClose={() => setEditing(null)}
              onSaved={() => {
                setEditing(null);
                load();
              }}
            />
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
