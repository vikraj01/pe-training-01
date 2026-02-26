import { Provider, ResourceState } from "../interfaces";

const API_BASE = "https://jsonplaceholder.typicode.com";

export const jsonPlaceholderProvider: Provider = {
  name: "jsonplaceholder",
  resources: {
    post: {
      plan(c) {
        return `+ jsonplaceholder_post "${c.title}" (userId: ${c.userId})`;
      },
      async apply(c): Promise<ResourceState> {
        const res = await fetch(`${API_BASE}/posts`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: c.title,
            body: c.body,
            userId: c.userId,
          }),
        });
        const data = await res.json();
        return { id: data.id, status: "published", title: data.title };
      },
      async destroy(id) {
        await fetch(`${API_BASE}/posts/${id}`, { method: "DELETE" });
      },
    },

    todo: {
      plan(c) {
        return `+ jsonplaceholder_todo "${c.title}" (completed: ${c.completed})`;
      },
      async apply(c): Promise<ResourceState> {
        const res = await fetch(`${API_BASE}/todos`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: c.title,
            completed: c.completed,
            userId: c.userId,
          }),
        });
        const data = await res.json();
        return { id: data.id, status: data.completed ? "done" : "pending", title: data.title };
      },
      async destroy(id) {
        await fetch(`${API_BASE}/todos/${id}`, { method: "DELETE" });
      },
    },

    user: {
      plan(c) {
        return `+ jsonplaceholder_user "${c.name}" (email: ${c.email})`;
      },
      async apply(c): Promise<ResourceState> {
        const res = await fetch(`${API_BASE}/users`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: c.name,
            email: c.email,
            username: c.username,
          }),
        });
        const data = await res.json();
        return { id: data.id, status: "active", name: data.name };
      },
      async destroy(id) {
        await fetch(`${API_BASE}/users/${id}`, { method: "DELETE" });
      },
    },
  },
};
