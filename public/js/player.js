
// public/js/player.js - Enhanced with Premium Features
let songs = [], currentIndex = 0, audio = new Audio();
let isPlaying = false, isShuffle = false, isRepeat = false;
let currentUser = null;

document.addEventListener("DOMContentLoaded", async () => {
  // Dark mode persistence (set first)
  if (localStorage.getItem("dark") === "true") {
    document.body.classList.add("dark");
  }
  updateDarkModeButtonText();
  
  // Load user info first
  await loadUserInfo();
  
  // Load songs
  await loadSongs();
  
  // Load playlists AFTER user is loaded
  await loadPlaylists();

  // Setup upgrade button
  setupUpgradeButton();
});

// Load current user information
async function loadUserInfo() {
  try {
    const res = await fetch('/api/user');
    currentUser = await res.json();
    
    if (!currentUser) {
      return;
    }

    const badge = document.getElementById('userBadge');
    const usernameDisplay = document.getElementById('usernameDisplay');
    const upgradeBtn = document.getElementById('upgradeBtn');

    // Set username
    if (currentUser.username) {
      usernameDisplay.textContent = currentUser.username;
    }

    // Handle guest users
    if (currentUser.is_guest) {
      badge.innerHTML = '👤 Guest User';
      badge.style.color = '#999';
      if (upgradeBtn) upgradeBtn.style.display = 'none';
    } 
    // Handle premium users
    else if (currentUser.is_premium) {
      badge.innerHTML = '💎 Premium Member';
      badge.style.color = '#ffd700';
      badge.style.fontWeight = '700';
      document.getElementById('premiumBadge').style.display = 'block';
      if (upgradeBtn) upgradeBtn.style.display = 'none';
    } 
    // Handle free users
    else {
      badge.innerHTML = '🆓 Free User';
      if (upgradeBtn) upgradeBtn.style.display = 'block';
    }
  } catch (err) {
    console.error('Error loading user info:', err);
  }
}

// Load songs from API
async function loadSongs() {
  try {
    const res = await fetch("/api/songs");
    songs = await res.json();
    console.log("Loaded songs:", songs);
    renderSongs();
  } catch (err) {
    console.error('Error loading songs:', err);
    document.getElementById("songGrid").innerHTML = 
      "<p style='color:red; text-align:center; padding:50px; grid-column:1/-1;'>" +
      "Error loading songs. <a href='/logout' style='color: var(--primary);'>Logout & login again</a>" +
      "</p>";
  }
}

// Render songs in the grid
function renderSongs() {
  const grid = document.getElementById("songGrid");
  
  if (songs.length === 0) {
    grid.innerHTML = "<p style='text-align:center; padding:50px; color:#666; grid-column:1/-1;'>No songs available.</p>";
    return;
  }

  grid.innerHTML = "";
  songs.forEach((song, index) => {
    const card = document.createElement("div");
    card.className = "song-card";
    
    // Add premium class if it's a premium song
    if (song.is_premium === 1) {
      card.classList.add("premium");
    }
    
    // Lock song if user doesn't have access
    const isLocked = song.is_premium === 1 && (!currentUser || !currentUser.is_premium);
    if (isLocked) {
      card.classList.add("locked");
    }

    card.innerHTML = `
      <img 
        src="images/${song.cover || 'default.jpg'}" 
        class="song-cover" 
        alt="${song.title}"
        onerror="this.src='images/default.jpg'"
      />
      <div class="song-info">
        <h3>${song.title}</h3>
        <p>${song.artist || 'Unknown Artist'}</p>
        ${song.is_premium === 1 ? '<span class="song-type">Premium</span>' : '<span class="song-type">Free</span>'}
      </div>
      <div class="song-actions">
        ${!isLocked ? `<button class="favorite-btn" data-id="${song.id}" title="Add to favorites">♡</button>` : ''}
        ${!isLocked && currentUser && !currentUser.is_guest ? `<button class="add-to-playlist-btn" data-id="${song.id}" title="Add to playlist">➕</button>` : ''}
      </div>
    `;

    // Click handler for playing
    card.onclick = (e) => {
      if (!e.target.classList.contains("favorite-btn") && !e.target.classList.contains("add-to-playlist-btn")) {
        if (isLocked) {
          alert('🔒 This is a premium song. Upgrade to Premium to unlock it!');
          document.getElementById('upgradeModal').classList.add('active');
        } else {
          playSong(index);
        }
      }
    };

    grid.appendChild(card);
  });

  setupFavorites();
  setupAddToPlaylist();
}

// Setup add to playlist functionality
function setupAddToPlaylist() {
  document.querySelectorAll(".add-to-playlist-btn").forEach(btn => {
    btn.onclick = async (e) => {
      e.stopPropagation();
      
      if (!currentUser || currentUser.is_guest) {
        alert('Please login to add songs to playlists!');
        return;
      }
      
      // Get user's playlists
      try {
        const res = await fetch("/api/playlists");
        if (!res.ok) {
          alert('Failed to load playlists. Please create a playlist first!');
          return;
        }
        
        const playlists = await res.json();
        
        if (!playlists || playlists.length === 0) {
          alert('You have no playlists. Create one first!');
          return;
        }
        
        // Create a selection menu
        const songId = btn.dataset.id;
        const options = playlists.map(p => `${p.id}|${p.name}`).join('\n');
        const selected = prompt('Select a playlist to add this song to:\n\n' + playlists.map(p => p.name).join('\n'), playlists[0].name);
        
        if (!selected) return;
        
        const playlist = playlists.find(p => p.name === selected);
        if (!playlist) return;
        
        // Add song to playlist
        const addRes = await fetch(`/api/playlists/${playlist.id}/songs`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ song_id: songId })
        });
        
        const addData = await addRes.json();
        
        if (addData.success) {
          alert(`✅ Song added to "${playlist.name}"!`);
        } else if (addData.error === 'Song already in playlist') {
          alert('⚠️ This song is already in that playlist!');
        } else {
          alert('Error: ' + (addData.error || 'Failed to add song'));
        }
      } catch (err) {
        console.error('Error adding to playlist:', err);
        alert('Error adding song to playlist');
      }
    };
  });
}

// Setup favorite button handlers
function setupFavorites() {
  document.querySelectorAll(".favorite-btn").forEach(btn => {
    btn.onclick = async (e) => {
      e.stopPropagation();

      if (!currentUser || currentUser.is_guest) {
        alert('Please login to add songs to favorites!');
        return;
      }

      const songId = btn.dataset.id;
      try {
        const res = await fetch("/api/toggle-favorite", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ song_id: songId })
        });
        
        if (!res.ok) {
          throw new Error('Failed to toggle favorite');
        }
        
        const data = await res.json();
        
        if (data.success) {
          btn.classList.toggle("favorited", data.is_favorite);
          btn.textContent = data.is_favorite ? "♥" : "♡";
          console.log('Favorite toggled:', data.is_favorite);
          
          // Also manage Favourites playlist
          await manageFavouritesPlaylist(songId, data.is_favorite);
        } else {
          alert('Error toggling favorite: ' + (data.error || 'Unknown error'));
        }
      } catch (err) {
        console.error('Error toggling favorite:', err);
        alert('Failed to toggle favorite. Please try again.');
      }
    };
  });
}

// Manage song in Favourites playlist
async function manageFavouritesPlaylist(songId, isFavorite) {
  try {
    // Get playlists to find Favourites
    const res = await fetch("/api/playlists");
    const playlists = await res.json();
    const favouritesPlaylist = playlists.find(p => p.name === 'Favourites');
    
    if (!favouritesPlaylist) return;
    
    if (isFavorite) {
      // Add to Favourites playlist
      await fetch(`/api/playlists/${favouritesPlaylist.id}/songs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ song_id: songId })
      });
    } else {
      // Remove from Favourites playlist
      await fetch(`/api/playlists/${favouritesPlaylist.id}/songs/${songId}`, {
        method: 'DELETE'
      });
    }
  } catch (err) {
    console.error('Error managing Favourites playlist:', err);
  }
}

// Play a song
function playSong(index) {
  if (index < 0 || index >= songs.length) return;
  
  currentIndex = index;
  const song = songs[index];
  
  audio.src = `songs/${song.filename}`;
  audio.play();
  isPlaying = true;
  
  const playBtn = document.getElementById("playPauseBtn");
  playBtn.textContent = "⏸️";
  playBtn.title = "Pause";
  document.getElementById("currentSongTitle").textContent = `🎵 ${song.title} - ${song.artist || 'Unknown'}`;
}

// Player Controls
document.getElementById("playPauseBtn").onclick = () => {
  if (songs.length === 0) return;
  
  if (isPlaying) {
    audio.pause();
  } else {
    audio.play();
  }
  isPlaying = !isPlaying;
  
  const playBtn = document.getElementById("playPauseBtn");
  if (isPlaying) {
    playBtn.textContent = "⏸️";
    playBtn.title = "Pause";
  } else {
    playBtn.textContent = "▶️";
    playBtn.title = "Play";
  }
};

document.getElementById("prevBtn").onclick = () => {
  if (songs.length === 0) return;
  playSong((currentIndex - 1 + songs.length) % songs.length);
};

document.getElementById("nextBtn").onclick = () => {
  if (songs.length === 0) return;
  playSong((currentIndex + 1) % songs.length);
};

document.getElementById("shuffleBtn").onclick = () => {
  isShuffle = !isShuffle;
  const btn = document.getElementById("shuffleBtn");
  btn.style.opacity = isShuffle ? "1" : "0.6";
  btn.title = isShuffle ? "Shuffle: ON" : "Shuffle: OFF";
};

document.getElementById("repeatBtn").onclick = () => {
  isRepeat = !isRepeat;
  const btn = document.getElementById("repeatBtn");
  btn.style.opacity = isRepeat ? "1" : "0.6";
  btn.title = isRepeat ? "Repeat: ON" : "Repeat: OFF";
};

// Auto-play next song
audio.addEventListener("ended", () => {
  if (isRepeat) {
    playSong(currentIndex);
  } else {
    const nextIndex = isShuffle 
      ? Math.floor(Math.random() * songs.length)
      : (currentIndex + 1) % songs.length;
    playSong(nextIndex);
  }
});

// Update progress bar
audio.addEventListener("timeupdate", () => {
  const progress = (audio.currentTime / audio.duration) * 100;
  document.getElementById("progress").value = progress;
  document.getElementById("currentTime").textContent = formatTime(audio.currentTime);
  document.getElementById("duration").textContent = formatTime(audio.duration);
});

// Progress bar input
document.getElementById("progress").oninput = (e) => {
  audio.currentTime = (e.target.value / 100) * audio.duration;
};

// Volume control
document.getElementById("volume").oninput = (e) => {
  audio.volume = e.target.value;
};

// Format time in MM:SS
function formatTime(seconds) {
  if (!seconds || isNaN(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

// Load playlists
async function loadPlaylists() {
  if (!currentUser || currentUser.is_guest) return;

  try {
    const res = await fetch("/api/playlists");
    
    if (!res.ok) {
      console.error('Failed to load playlists:', res.status);
      return;
    }
    
    const playlists = await res.json();
    const container = document.getElementById("playlistsList");
    container.innerHTML = "";
    
    if (!playlists || playlists.length === 0) {
      container.innerHTML = '<p style="padding:10px; color:#999; font-size:0.9rem;">No playlists yet. Create one!</p>';
      return;
    }
    
    // Separate Favourites from other playlists
    const favouritesPlaylist = playlists.find(p => p.name === 'Favourites');
    const otherPlaylists = playlists.filter(p => p.name !== 'Favourites');
    
    // Add Favourites first if it exists
    if (favouritesPlaylist) {
      const div = document.createElement("div");
      div.className = "playlist-item playlist-item-favourites";
      div.innerHTML = `
        <button class="playlist-view-btn" data-id="${favouritesPlaylist.id}" data-name="${favouritesPlaylist.name}" title="View your favorite songs">
          ❤️ ${favouritesPlaylist.name}
        </button>
        <span class="playlist-lock-icon" title="Auto-managed">🔒</span>
      `;
      container.appendChild(div);
      
      const btn = div.querySelector('.playlist-view-btn');
      btn.onclick = (e) => {
        e.stopPropagation();
        const playlistId = btn.dataset.id;
        const playlistName = btn.dataset.name;
        openPlaylistModal(playlistId, playlistName);
      };
    }
    
    // Add other playlists
    otherPlaylists.forEach(playlist => {
      const div = document.createElement("div");
      div.className = "playlist-item";
      div.innerHTML = `
        <button class="playlist-view-btn" data-id="${playlist.id}" data-name="${playlist.name}" title="View & manage songs">
          📋 ${playlist.name}
        </button>
        <button class="delete-playlist-btn" data-id="${playlist.id}" title="Delete">✕</button>
      `;
      container.appendChild(div);
      
      const viewBtn = div.querySelector('.playlist-view-btn');
      viewBtn.onclick = (e) => {
        e.stopPropagation();
        const playlistId = viewBtn.dataset.id;
        const playlistName = viewBtn.dataset.name;
        openPlaylistModal(playlistId, playlistName);
      };
      
      const delBtn = div.querySelector('.delete-playlist-btn');
      delBtn.onclick = (e) => {
        e.stopPropagation();
        const playlistId = delBtn.dataset.id;
        if (confirm('Delete this playlist?')) {
          deletePlaylist(playlistId);
        }
      };
    });
  } catch (err) {
    console.error('Error loading playlists:', err);
    const container = document.getElementById("playlistsList");
    container.innerHTML = '<p style="padding:10px; color:red; font-size:0.9rem;">Error loading playlists</p>';
  }
}

// Delete playlist
async function deletePlaylist(playlistId) {
  try {
    const res = await fetch(`/api/playlists/${playlistId}`, {
      method: 'DELETE'
    });
    
    if (res.ok) {
      loadPlaylists();
      alert('✅ Playlist deleted!');
    }
  } catch (err) {
    console.error('Error deleting playlist:', err);
    alert('Error deleting playlist');
  }
}

// New playlist button
document.getElementById("newPlaylistBtn").onclick = async () => {
  if (!currentUser || currentUser.is_guest) {
    alert('Please login to create playlists!');
    return;
  }

  const name = prompt("Enter playlist name:");
  if (!name || name.trim() === "") {
    alert('Playlist name cannot be empty!');
    return;
  }

  try {
    const res = await fetch("/api/playlists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim() })
    });

    if (!res.ok) {
      throw new Error('Failed to create playlist');
    }
    
    const data = await res.json();
    
    if (data.success) {
      loadPlaylists();
      alert('✅ Playlist "' + name.trim() + '" created successfully!');
    } else {
      alert('Error: ' + (data.error || 'Failed to create playlist'));
    }
  } catch (err) {
    console.error('Error creating playlist:', err);
    alert('Error creating playlist. Please try again.');
  }
};

// Update dark mode button text
function updateDarkModeButtonText() {
  const btn = document.getElementById("darkModeToggle");
  const isDark = document.body.classList.contains("dark");
  btn.textContent = isDark ? "☀️ Light Mode" : "🌙 Dark Mode";
}

// Dark mode toggle
document.getElementById("darkModeToggle").onclick = () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("dark", document.body.classList.contains("dark"));
  updateDarkModeButtonText();
};

// Search functionality
document.getElementById("searchInput").oninput = (e) => {
  const term = e.target.value.toLowerCase();
  document.querySelectorAll(".song-card").forEach((card, index) => {
    const song = songs[index];
    const matches = song && `${song.title} ${song.artist}`.toLowerCase().includes(term);
    card.style.display = matches ? "" : "none";
  });
};

// Setup upgrade button visibility
function setupUpgradeButton() {
  const upgradeBtn = document.getElementById('upgradeBtn');
  if (!upgradeBtn) return;

  if (!currentUser) {
    upgradeBtn.style.display = 'none';
  } else if (currentUser.is_guest) {
    upgradeBtn.style.display = 'none';
  } else if (currentUser.is_premium) {
    upgradeBtn.style.display = 'none';
  } else {
    upgradeBtn.style.display = 'block';
  }
}
