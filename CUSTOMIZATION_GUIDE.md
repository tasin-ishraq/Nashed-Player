# 🎨 UI Customization & Advanced Features Guide

## Color Customization

All colors are defined using CSS variables in [public/css/style.css](public/css/style.css). You can easily customize them:

```css
:root {
  --primary: #00bcd4;        /* Main brand color (Cyan) */
  --primary-dark: #0097a7;   /* Darker primary */
  --accent: #009688;         /* Accent color (Teal) */
  --accent-light: #4db8a8;   /* Light accent */
  --gold: #ffd700;           /* Premium color (Gold) */
  --danger: #ff1744;         /* Alert/danger color */
  --warning: #ff9800;        /* Warning color */
  --success: #4caf50;        /* Success color */
  --bg-light: #f8fffe;       /* Light background */
  --bg-dark: #0f172a;        /* Dark background */
  --card-light: #ffffff;     /* Light card background */
  --card-dark: #1e293b;      /* Dark card background */
  --text-dark: #1a1a2e;      /* Dark text */
  --text-light: #e2e8f0;     /* Light text */
  --border-light: #e0e0e0;   /* Light border */
  --border-dark: #334155;    /* Dark border */
}
```

### Examples of Color Changes

#### Change Primary Color from Cyan to Purple
```css
:root {
  --primary: #9c27b0;        /* Purple */
  --primary-dark: #7b1fa2;
  --accent: #673ab7;
  --accent-light: #9575cd;
}
```

#### Change Gold (Premium) Color from Gold to Silver
```css
:root {
  --gold: #c0c0c0;           /* Silver */
  --warning: #808080;
}
```

---

## 🎬 Animation Customization

### Modify Animation Speed
```css
/* Current: 0.5s */
.logo {
  animation: fadeInUp 0.5s ease-out;
}

/* Change to 1s for slower animation */
.logo {
  animation: fadeInUp 1s ease-out;
}
```

### Available Animations
- `fadeInUp` - Fade in while moving up
- `slideInLeft` - Slide in from left
- `pulse` - Pulsing opacity
- `glow` - Glowing box shadow
- `bounce` - Bouncing motion

---

## 🎯 Add New Features

### Feature 1: Add Notification Toast

Add to [public/js/player.js](public/js/player.js):
```javascript
function showNotification(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `notification notification-${type}`;
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${type === 'success' ? '#4caf50' : '#ff1744'};
    color: white;
    padding: 16px 24px;
    border-radius: 8px;
    z-index: 2000;
    animation: slideInLeft 0.3s ease-out;
  `;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// Usage
showNotification('✅ Song added to favorites!', 'success');
showNotification('❌ Error loading songs', 'error');
```

### Feature 2: Add Song Duration Display

Modify [public/js/player.js](public/js/player.js):
```javascript
function renderSongs() {
  const grid = document.getElementById("songGrid");
  
  if (songs.length === 0) {
    grid.innerHTML = "<p style='text-align:center; padding:50px; color:#666;'>No songs available.</p>";
    return;
  }

  grid.innerHTML = "";
  songs.forEach((song, index) => {
    const card = document.createElement("div");
    card.className = "song-card";
    
    // Format duration
    const duration = song.duration ? formatTime(song.duration) : "Unknown";
    
    card.innerHTML = `
      <img src="images/${song.cover || 'default.jpg'}" class="song-cover" alt="${song.title}"/>
      <div class="song-info">
        <h3>${song.title}</h3>
        <p>${song.artist || 'Unknown Artist'}</p>
        <small style="color: #999; font-size: 0.85rem;">⏱️ ${duration}</small>
      </div>
    `;
    grid.appendChild(card);
  });
}
```

### Feature 3: Add Song Queue Display

Add to [public/main.html](public/main.html):
```html
<!-- Add before </div> (before closing main-content) -->
<div id="queuePanel" style="display: none; padding: 20px; margin-top: 20px; background: var(--card-light); border-radius: 12px;">
  <h3>🎶 Now Playing Queue</h3>
  <div id="queueList"></div>
</div>
```

Add to [public/js/player.js](public/js/player.js):
```javascript
function updateQueue() {
  const queueList = document.getElementById('queueList');
  queueList.innerHTML = '';
  
  // Show next 5 songs
  for (let i = currentIndex + 1; i < Math.min(currentIndex + 6, songs.length); i++) {
    const song = songs[i];
    const item = document.createElement('div');
    item.style.cssText = 'padding: 10px; border-bottom: 1px solid #ddd; cursor: pointer;';
    item.innerHTML = `${i - currentIndex}. ${song.title} - ${song.artist}`;
    item.onclick = () => playSong(i);
    queueList.appendChild(item);
  }
}

// Call after playing a song
function playSong(index) {
  // ... existing code ...
  updateQueue();
}
```

### Feature 4: Add Equalizer

Add to [public/main.html](public/main.html):
```html
<!-- Add in player-section -->
<div style="display: flex; gap: 10px; align-items: center; margin-top: 1rem;">
  <label for="bass">Bass:</label>
  <input type="range" id="bass" min="0" max="100" value="50" style="width: 100px;">
  <label for="treble">Treble:</label>
  <input type="range" id="treble" min="0" max="100" value="50" style="width: 100px;">
</div>
```

---

## 🔧 Developer Tips

### 1. Debug Songs Loading
In [public/js/player.js](public/js/player.js):
```javascript
async function loadSongs() {
  try {
    const res = await fetch("/api/songs");
    songs = await res.json();
    console.log("Loaded songs:", songs);  // ← Check browser console (F12)
    console.log("Premium count:", songs.filter(s => s.is_premium === 1).length);
    console.log("Free count:", songs.filter(s => s.is_premium === 0).length);
    renderSongs();
  } catch (err) {
    console.error('Error loading songs:', err);
  }
}
```

### 2. Test Premium Features
Open browser console (F12) and run:
```javascript
// Check current user
console.log(currentUser);

// Check all songs
console.log(songs);

// Find premium songs
console.log(songs.filter(s => s.is_premium === 1));

// Test modal
document.getElementById('upgradeModal').classList.add('active');
```

### 3. Monitor API Calls
In browser DevTools Network tab, filter by XHR to see all API calls:
- `/api/songs` - Get all songs
- `/api/user` - Get user info
- `/api/playlists` - Get playlists
- `/api/toggle-favorite` - Add/remove favorites

---

## 📱 Responsive Breakpoints

The app uses these breakpoints:
- **Desktop**: > 1024px - Full layout
- **Tablet**: 768px - 1024px - Adjusted grid
- **Mobile**: < 768px - Single column

### Test Responsive Design
1. Press F12 in browser
2. Click device toolbar icon
3. Select different devices to test

---

## 🚀 Performance Tips

### 1. Image Optimization
Replace large cover images with optimized versions:
```bash
# Using ImageMagick (if installed)
magick convert input.jpg -resize 300x300 -quality 85 output.jpg
```

### 2. Lazy Load Images
Modify [public/css/style.css](public/css/style.css):
```css
.song-cover {
  width: 100%;
  height: 220px;
  object-fit: cover;
  transition: all 0.4s ease;
  position: relative;
  loading: lazy; /* Add this */
}
```

### 3. Cache Control
The app automatically caches dark mode preference. Add more caching:
```javascript
// Cache songs list
if (localStorage.getItem('cachedSongs')) {
  songs = JSON.parse(localStorage.getItem('cachedSongs'));
  renderSongs();
}

// After fetching
localStorage.setItem('cachedSongs', JSON.stringify(songs));
```

---

## 🎓 Advanced Customizations

### Customize Song Card Styling
Modify `.song-card` in [public/css/style.css](public/css/style.css):
```css
.song-card {
  background: var(--card-light);
  border-radius: 16px;           /* Change to 0 for square cards */
  overflow: hidden;
  box-shadow: var(--shadow-md);
  /* Add: */
  border: 3px solid var(--primary);
  backdrop-filter: blur(10px);
}
```

### Change Header Style
```css
.main-header {
  background: linear-gradient(135deg, var(--primary), var(--accent));
  /* Or change to solid color: */
  background: #2c3e50;
  /* Or apply glass effect: */
  background: rgba(0, 188, 212, 0.1);
  backdrop-filter: blur(20px);
}
```

### Customize Player Controls
```css
.controls button {
  background: linear-gradient(135deg, var(--primary), var(--accent));
  border-radius: 12px;  /* Change to 50% for circle buttons */
  padding: 12px 18px;   /* Increase for bigger buttons */
  font-size: 1.4rem;    /* Change text size */
}
```

---

## 🎵 Add Custom Audio Effects (Advanced)

Using Web Audio API:
```javascript
// Create audio context
const audioContext = new (window.AudioContext || window.webkitAudioContext)();
const analyser = audioContext.createAnalyser();

// Connect audio element
const source = audioContext.createMediaElementAudioSource(audio);
source.connect(analyser);
analyser.connect(audioContext.destination);

// Get frequency data for visualizer
function getFrequencyData() {
  const dataArray = new Uint8Array(analyser.frequencyBinCount);
  analyser.getByteFrequencyData(dataArray);
  return dataArray;
}
```

---

## 📊 Database Customization

### Add More Song Fields
Update [DATABASE_SETUP.md](DATABASE_SETUP.md):
```sql
ALTER TABLE songs ADD COLUMN rating FLOAT DEFAULT 0;
ALTER TABLE songs ADD COLUMN listens INT DEFAULT 0;
ALTER TABLE songs ADD COLUMN uploaded_by INT;
ALTER TABLE songs ADD FOREIGN KEY (uploaded_by) REFERENCES users(id);
```

### Add User Stats
```sql
CREATE TABLE user_stats (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  total_listens INT DEFAULT 0,
  favorite_songs INT DEFAULT 0,
  playlists_count INT DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

---

**Happy Customizing! 🎨✨**

For more help, check the browser console (F12) for error messages and API responses!
