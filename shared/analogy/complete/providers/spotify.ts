import { Provider, ResourceState } from "../interfaces";

const API_BASE = "https://api.spotify.com/v1";

export const spotifyProvider: Provider = {
  name: "spotify",
  resources: {
    playlist: {
      plan(c) {
        return `+ spotify_playlist "${c.name}" (public: ${c.public}, description: "${c.description}")`;
      },
      async apply(c): Promise<ResourceState> {
        const res = await fetch(`${API_BASE}/users/${c.userId}/playlists`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${c.token}`,
          },
          body: JSON.stringify({
            name: c.name,
            description: c.description,
            public: c.public,
          }),
        });
        const data = await res.json();
        return { id: data.id, status: "created", name: data.name, url: data.external_urls?.spotify };
      },
      async destroy(id) {
        await fetch(`${API_BASE}/playlists/${id}/followers`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${process.env.SPOTIFY_TOKEN}` },
        });
      },
    },

    playlist_tracks: {
      plan(c) {
        return `+ spotify_playlist_tracks "${c.playlistId}" (adding ${c.trackUris.length} tracks)`;
      },
      async apply(c): Promise<ResourceState> {
        const res = await fetch(`${API_BASE}/playlists/${c.playlistId}/tracks`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${c.token}`,
          },
          body: JSON.stringify({
            uris: c.trackUris,
            position: c.position || 0,
          }),
        });
        const data = await res.json();
        return { id: data.snapshot_id, status: "added", trackCount: c.trackUris.length };
      },
      async destroy(id) {
        // Spotify doesn't delete tracks by snapshot — you'd remove them individually
        console.log(`Removing tracks from snapshot ${id}`);
      },
    },
  },
};
