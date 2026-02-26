import { terraform } from "../interfaces";
import { awsProvider } from "./aws";
import { jsonPlaceholderProvider } from "./jsonplaceholder";
import { spotifyProvider } from "./spotify";

// --- AWS ---
await terraform("apply", awsProvider, [
  { type: "instance", config: { name: "web-server", instanceType: "t3.micro", ami: "ami-0abc123", region: "us-east-1", token: "xxx" } },
  { type: "s3_bucket", config: { name: "my-assets", region: "us-east-1", versioning: true, token: "xxx" } },
  { type: "lambda_function", config: { name: "api-handler", runtime: "nodejs20.x", memory: 256, handler: "index.handler", token: "xxx" } },
]);

// --- JSONPlaceholder (real API — actually works) ---
await terraform("apply", jsonPlaceholderProvider, [
  { type: "post", config: { title: "Hello World", body: "My first post", userId: 1 } },
  { type: "todo", config: { title: "Learn interfaces", completed: false, userId: 1 } },
  { type: "user", config: { name: "John Doe", email: "john@test.com", username: "johndoe" } },
]);

// --- Spotify ---
await terraform("apply", spotifyProvider, [
  { type: "playlist", config: { name: "Chill Vibes", description: "Weekend music", public: true, userId: "user123", token: "xxx" } },
  { type: "playlist_tracks", config: { playlistId: "abc123", trackUris: ["spotify:track:xxx", "spotify:track:yyy"], token: "xxx" } },
]);

// --- Destroy ---
await terraform("destroy", awsProvider, [
  { type: "instance", config: { id: "i-0abc123" } },
  { type: "s3_bucket", config: { id: "my-assets" } },
]);

await terraform("destroy", jsonPlaceholderProvider, [
  { type: "post", config: { id: "1" } },
  { type: "todo", config: { id: "1" } },
]);
