
require('dotenv').config();
const express = require('express');
const mysql = require('mysql2');
const session = require('express-session');
const path = require('path');
const bcrypt = require('bcrypt');

const app = express();

/* ===================== MIDDLEWARE ===================== */

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: true // IMPORTANT for guest users
}));

/* ===================== DATABASE ===================== */

const db = mysql.createConnection({
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'media_player_db',
  port: 3306
});

db.connect(err => {
  if (err) throw err;
  console.log('MySQL Connected – Everything works now!');
});

/* ===================== STATIC FILES ===================== */

app.use(express.static(path.join(__dirname, '../public')));
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/welcome.html'));
});
app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/login.html'));
});

app.get('/signup', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/signup.html'));
});

/* ===================== AUTH MIDDLEWARE ===================== */

function requireAuth(req, res, next) {
  if (!req.session.user || req.session.user.is_guest) {
    return res.status(401).json({ error: 'Login required' });
  }
  next();
}

function requirePremium(req, res, next) {
  if (!req.session.user || !req.session.user.is_premium) {
    return res.status(403).json({ error: 'Premium required' });
  }
  next();
}

/* ===================== ROUTES ===================== */

/* ---------- HELPER: AUTO-CREATE FAVOURITES PLAYLIST ---------- */
function ensureFavouritesPlaylist(userId, callback) {
  // Check if Favourites playlist exists
  db.query(
    'SELECT id FROM playlists WHERE user_id = ? AND name = "Favourites"',
    [userId],
    (err, results) => {
      if (results && results.length > 0) {
        callback(results[0].id);
        return;
      }
      
      // Create Favourites playlist if it doesn't exist
      db.query(
        'INSERT INTO playlists (user_id, name) VALUES (?, ?)',
        [userId, 'Favourites'],
        (err, result) => {
          callback(result?.insertId || null);
        }
      );
    }
  );
}

/* ---------- GUEST LOGIN ---------- */
app.get('/guest', (req, res) => {
  req.session.user = {
    id: null,
    username: 'Guest',
    is_guest: true,
    is_premium: false
  };
  res.redirect('/main.html');
});

/* ---------- AUTH ---------- */
app.post('/signup', async (req, res) => {
  const { username, email, phone, password } = req.body;
  const hashed = await bcrypt.hash(password, 10);

  db.query(
    'INSERT INTO users (username, email, phone, password) VALUES (?, ?, ?, ?)',
    [username, email, phone, hashed],
    (err, result) => {
      if (err) return res.send('Signup error');
      
      // Auto-create Favourites playlist for new user
      const userId = result.insertId;
      ensureFavouritesPlaylist(userId, () => {
        res.redirect('/login.html');
      });
    }
  );
});

app.post('/login', (req, res) => {
  const { identifier, password } = req.body;

  db.query(
    'SELECT * FROM users WHERE username = ? OR email = ?',
    [identifier, identifier],
    async (err, results) => {
      if (err || results.length === 0) return res.send('Invalid login');

      const user = results[0];
      const match = await bcrypt.compare(password, user.password);
      if (!match) return res.send('Invalid password');

      // Ensure Favourites playlist exists
      ensureFavouritesPlaylist(user.id, () => {
        req.session.user = {
          id: user.id,
          username: user.username,
          is_guest: false,
          is_premium: user.is_premium === 1
        };

        res.redirect('/main.html');
      });
    }
  );
});

/* ---------- LOGOUT ---------- */
app.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/');
  });
});

/* ---------- USER INFO ---------- */
app.get('/api/user', (req, res) => {
  res.json(req.session.user || null);
});

/* ---------- SONGS ---------- */
app.get('/api/songs', (req, res) => {
  const isPremium = req.session.user && req.session.user.is_premium;
  const fs = require('fs');
  const path = require('path');
  
  // If premium user, show all songs; if free/guest, hide premium songs
  const query = isPremium 
    ? 'SELECT * FROM songs ORDER BY FIELD(is_premium, 0, 1), title ASC'
    : 'SELECT * FROM songs WHERE is_premium = 0 ORDER BY title ASC';
  
  db.query(query, (err, results) => {
    if (err) {
      console.error('Database error:', err);
      return res.json([]);
    }
    
    // Check for premium folder songs (only for premium users)
    if (isPremium) {
      try {
        const songsDir = path.join(__dirname, '..', 'public', 'songs');
        const premiumDir = path.join(songsDir, 'premium');
        
        if (fs.existsSync(premiumDir)) {
          const premiumFiles = fs.readdirSync(premiumDir)
            .filter(f => f.endsWith('.mp3') || f.endsWith('.wav') || f.endsWith('.m4a'))
            .map((filename, idx) => ({
              id: 9000 + idx,
              title: filename.replace(/\.[^.]*$/, '').replace(/-/g, ' ').replace(/_/g, ' '),
              artist: 'Premium Collection',
              filename: `premium/${filename}`,
              is_premium: 1,
              cover: 'default.jpg'
            }));
          
          results = [...(results || []), ...premiumFiles];
          console.log(`Loaded ${premiumFiles.length} premium folder songs`);
        }
      } catch (e) {
        console.error('Error reading premium folder:', e);
      }
    }
    
    res.json(results || []);
  });
});

/* ---------- PREMIUM SONGS ONLY ---------- */
app.get('/api/premium-songs', requirePremium, (req, res) => {
  db.query('SELECT * FROM songs WHERE is_premium = 1 ORDER BY title ASC', (err, results) => {
    if (err) return res.json([]);
    res.json(results || []);
  });
});

/* ---------- FAVORITES (AUTH ONLY) ---------- */
app.post('/api/favorites', requireAuth, (req, res) => {
  const { song_id } = req.body;
  const userId = req.session.user.id;

  db.query(
    'INSERT IGNORE INTO favorites (user_id, song_id) VALUES (?, ?)',
    [userId, song_id],
    () => res.json({ success: true })
  );
});

/* ---------- TOGGLE FAVORITE ---------- */
app.post('/api/toggle-favorite', requireAuth, (req, res) => {
  const { song_id } = req.body;
  const userId = req.session.user.id;

  // Check if already favorited
  db.query(
    'SELECT id FROM favorites WHERE user_id = ? AND song_id = ?',
    [userId, song_id],
    (err, results) => {
      if (results.length > 0) {
        // Remove favorite
        db.query(
          'DELETE FROM favorites WHERE user_id = ? AND song_id = ?',
          [userId, song_id],
          () => res.json({ success: true, is_favorite: false })
        );
      } else {
        // Add favorite
        db.query(
          'INSERT INTO favorites (user_id, song_id) VALUES (?, ?)',
          [userId, song_id],
          () => res.json({ success: true, is_favorite: true })
        );
      }
    }
  );
});

/* ---------- PLAYLISTS (AUTH ONLY) ---------- */
// Get all playlists for the current user
app.get('/api/playlists', requireAuth, (req, res) => {
  const userId = req.session.user.id;
  
  db.query(
    'SELECT id, name, created_at FROM playlists WHERE user_id = ? ORDER BY created_at DESC',
    [userId],
    (err, results) => {
      if (err) {
        console.error('Error fetching playlists:', err);
        return res.json([]);
      }
      res.json(results || []);
    }
  );
});

// Create new playlist
app.post('/api/playlists', requireAuth, (req, res) => {
  const { name } = req.body;
  const userId = req.session.user.id;

  if (!name || name.trim() === '') {
    return res.status(400).json({ error: 'Playlist name is required' });
  }

  db.query(
    'INSERT INTO playlists (user_id, name) VALUES (?, ?)',
    [userId, name.trim()],
    (err, result) => {
      if (err) {
        console.error('Error creating playlist:', err);
        return res.status(500).json({ error: 'Failed to create playlist' });
      }
      res.json({ success: true, id: result.insertId, name: name.trim() });
    }
  );
});

/* ---------- DELETE PLAYLIST ---------- */
app.delete('/api/playlists/:id', requireAuth, (req, res) => {
  const playlistId = req.params.id;
  const userId = req.session.user.id;
  
  // Verify user owns the playlist
  db.query(
    'SELECT user_id FROM playlists WHERE id = ?',
    [playlistId],
    (err, results) => {
      if (err || !results || results.length === 0) {
        return res.status(404).json({ error: 'Playlist not found' });
      }
      
      if (results[0].user_id !== userId) {
        return res.status(403).json({ error: 'Not authorized' });
      }
      
      // Delete playlist
      db.query(
        'DELETE FROM playlists WHERE id = ?',
        [playlistId],
        (err) => {
          if (err) {
            return res.status(500).json({ error: 'Failed to delete' });
          }
          res.json({ success: true });
        }
      );
    }
  );
});
/* ---------- GET PLAYLIST SONGS ---------- */
app.get('/api/playlists/:id/songs', requireAuth, (req, res) => {
  const playlistId = req.params.id;
  const userId = req.session.user.id;
  
  // Verify user owns the playlist
  db.query(
    'SELECT user_id FROM playlists WHERE id = ?',
    [playlistId],
    (err, results) => {
      if (err || !results || results.length === 0) {
        return res.status(404).json({ error: 'Playlist not found' });
      }
      
      if (results[0].user_id !== userId) {
        return res.status(403).json({ error: 'Not authorized' });
      }
      
      // Get songs in playlist
      db.query(
        `SELECT s.* FROM songs s 
         INNER JOIN playlist_songs ps ON s.id = ps.song_id 
         WHERE ps.playlist_id = ? 
         ORDER BY ps.added_at DESC`,
        [playlistId],
        (err, songs) => {
          if (err) {
            console.error('Error fetching playlist songs:', err);
            return res.json([]);
          }
          res.json(songs || []);
        }
      );
    }
  );
});

/* ---------- ADD SONG TO PLAYLIST ---------- */
app.post('/api/playlists/:id/songs', requireAuth, (req, res) => {
  const playlistId = req.params.id;
  const { song_id } = req.body;
  const userId = req.session.user.id;
  
  // Verify user owns the playlist
  db.query(
    'SELECT user_id FROM playlists WHERE id = ?',
    [playlistId],
    (err, results) => {
      if (err || !results || results.length === 0) {
        return res.status(404).json({ error: 'Playlist not found' });
      }
      
      if (results[0].user_id !== userId) {
        return res.status(403).json({ error: 'Not authorized' });
      }
      
      // Check if song already in playlist
      db.query(
        'SELECT id FROM playlist_songs WHERE playlist_id = ? AND song_id = ?',
        [playlistId, song_id],
        (err, exists) => {
          if (exists && exists.length > 0) {
            return res.status(400).json({ error: 'Song already in playlist' });
          }
          
          // Add song to playlist
          db.query(
            'INSERT INTO playlist_songs (playlist_id, song_id) VALUES (?, ?)',
            [playlistId, song_id],
            (err) => {
              if (err) {
                console.error('Error adding song:', err);
                return res.status(500).json({ error: 'Failed to add song' });
              }
              res.json({ success: true });
            }
          );
        }
      );
    }
  );
});

/* ---------- REMOVE SONG FROM PLAYLIST ---------- */
app.delete('/api/playlists/:id/songs/:song_id', requireAuth, (req, res) => {
  const playlistId = req.params.id;
  const songId = req.params.song_id;
  const userId = req.session.user.id;
  
  // Verify user owns the playlist
  db.query(
    'SELECT user_id FROM playlists WHERE id = ?',
    [playlistId],
    (err, results) => {
      if (err || !results || results.length === 0) {
        return res.status(404).json({ error: 'Playlist not found' });
      }
      
      if (results[0].user_id !== userId) {
        return res.status(403).json({ error: 'Not authorized' });
      }
      
      // Remove song from playlist
      db.query(
        'DELETE FROM playlist_songs WHERE playlist_id = ? AND song_id = ?',
        [playlistId, songId],
        (err) => {
          if (err) {
            return res.status(500).json({ error: 'Failed to remove song' });
          }
          res.json({ success: true });
        }
      );
    }
  );
});
/* ---------- PREMIUM UPGRADE ---------- */
app.post('/upgrade', requireAuth, (req, res) => {
  const userId = req.session.user.id;

  db.query(
    'UPDATE users SET is_premium = 1 WHERE id = ?',
    [userId],
    (err) => {
      if (err) {
        console.error('Upgrade error:', err);
        return res.status(500).redirect('/main.html?error=upgrade_failed');
      }
      req.session.user.is_premium = true;
      res.redirect('/main.html');
    }
  );
});

/* ===================== SERVER ===================== */

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`LIVE → http://localhost:${PORT}`);
});

