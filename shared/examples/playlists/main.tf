terraform {
  required_providers {
    spotify = {
      source  = "conradludgate/spotify"
      version = "~> 0.2"
    }
  }
}

provider "spotify" {
  api_key = var.spotify_api_key
}

variable "spotify_api_key" {
  type      = string
  sensitive = true
}

data "spotify_search_track" "daft_punk" {
  artist = "Daft Punk"
  name   = "Get Lucky"
}

data "spotify_search_track" "queen" {
  artist = "Queen"
  name   = "Bohemian Rhapsody"
}

data "spotify_search_track" "beatles" {
  artist = "The Beatles"
  name   = "Here Comes The Sun"
}

data "spotify_search_track" "tame_impala" {
  artist = "Tame Impala"
  name   = "Let It Happen"
}

resource "spotify_playlist" "classics" {
  name   = "Terraform Classics"
  public = true

  tracks = [
    data.spotify_search_track.daft_punk.tracks[0].id,
    data.spotify_search_track.queen.tracks[0].id,
    data.spotify_search_track.beatles.tracks[0].id,
    data.spotify_search_track.tame_impala.tracks[0].id,
  ]
}

output "playlist_url" {
  value = "https://open.spotify.com/playlist/${spotify_playlist.classics.id}"
}
