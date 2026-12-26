export const STATUSES = [
  "applied",
  "pending",
  "interview",
  "offer",
  "accepted",
  "rejected",
  "withdrawn",
];
export const TYPES = [
  "full-time",
  "part-time",
  "contract",
  "internship",
  "temporary",
  "freelance",
];
export const COLORS = {
  applied: "#3855e8",
  pending: "#c98a00",
  interview: "#8a3ffc",
  offer: "#0891a8",
  accepted: "#168a4a",
  rejected: "#d1344b",
  withdrawn: "#6b7280",
};

export async function api(path, method = "GET", body) {
  const res = await fetch(`/api${path}`, {
    method,
    credentials: "include",
    cache: "no-store",
    headers: body && { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (res.ok) return data;
  if (res.status === 401 && !["/auth/login", "/auth/google"].includes(path))
    window.dispatchEvent(new Event("signed-out"));
  const detail = data.errors?.map((e) => `${e.field}: ${e.message}`).join(", ");
  throw new Error(
    detail ||
      data.message ||
      "Cannot reach the server. Is the backend running?",
  );
}

export async function allApplications() {
  let page = 1,
    items = [],
    more = true;
  while (more) {
    const r = await api(`/applications?limit=100&page=${page++}`);
    items = items.concat(r.data);
    more = r.pagination.hasNextPage;
  }
  return items;
}
