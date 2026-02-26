# 1. Create a Spotify app at https://developer.spotify.com/dashboard
# 2. Run the auth proxy (needed because Spotify uses OAuth):
docker run --rm -it -p 27228:27228 \
  --env SPOTIFY_CLIENT_ID="your_client_id" \
  --env SPOTIFY_CLIENT_SECRET="your_client_secret" \
  ghcr.io/conradludgate/spotify-auth-proxy

# 3. Visit http://localhost:27228 and authorize
# 4. Copy the API key it gives you

# 5. Apply
cd shared/examples/playlists
terraform init
terraform apply -var="spotify_api_key=YOUR_KEY"
