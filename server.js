/**
 * ThoughtDump Server
 * Express backend for anonymous social platform
 */

const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-memory storage for posts
let posts = [];
let postIdCounter = 1;

// Initialize with some sample posts
function initializeSamplePosts() {
  posts = [
    {
      id: postIdCounter++,
      content: 'Just found out that penguins have knees. My day is ruined.',
      username: 'AnonPenguin42',
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      likes: 24,
      tags: ['#mindblown', '#weird'],
      comments: [
        { id: 1, username: 'AnonOwl88', content: 'This changed my life!', timestamp: new Date(Date.now() - 3500000).toISOString() }
      ]
    },
    {
      id: postIdCounter++,
      content: 'Why is it called debugging if there are no bugs? 🤔',
      username: 'AnonCoder99',
      timestamp: new Date(Date.now() - 7200000).toISOString(),
      likes: 156,
      tags: ['#programming', '#question'],
      comments: []
    }
  ];
}

initializeSamplePosts();

// ==================== API Endpoints ====================

/**
 * GET /api/posts
 * Retrieve all posts in reverse chronological order
 */
app.get('/api/posts', (req, res) => {
  const sortedPosts = [...posts].sort((a, b) => 
    new Date(b.timestamp) - new Date(a.timestamp)
  );
  res.json(sortedPosts);
});

/**
 * POST /api/posts
 * Create a new post
 * Body: { content, username, tags }
 */
app.post('/api/posts', (req, res) => {
  const { content, username, tags } = req.body;

  // Validation
  if (!content || !username) {
    return res.status(400).json({ error: 'Content and username are required' });
  }

  if (content.length > 500) {
    return res.status(400).json({ error: 'Content exceeds 500 character limit' });
  }

  const newPost = {
    id: postIdCounter++,
    content: content.trim(),
    username: username.trim(),
    timestamp: new Date().toISOString(),
    likes: 0,
    tags: tags || [],
    comments: []
  };

  posts.push(newPost);
  res.status(201).json(newPost);
});

/**
 * PUT /api/posts/:id/like
 * Like or unlike a post
 */
app.put('/api/posts/:id/like', (req, res) => {
  const postId = parseInt(req.params.id);
  const post = posts.find(p => p.id === postId);

  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }

  post.likes += 1;
  res.json(post);
});

/**
 * POST /api/posts/:id/comments
 * Add a comment to a post
 * Body: { content, username }
 */
app.post('/api/posts/:id/comments', (req, res) => {
  const postId = parseInt(req.params.id);
  const { content, username } = req.body;

  if (!content || !username) {
    return res.status(400).json({ error: 'Content and username are required' });
  }

  const post = posts.find(p => p.id === postId);

  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }

  const newComment = {
    id: post.comments.length + 1,
    username: username.trim(),
    content: content.trim(),
    timestamp: new Date().toISOString()
  };

  post.comments.push(newComment);
  res.status(201).json(newComment);
});

/**
 * GET /api/posts/:id/comments
 * Get all comments for a post
 */
app.get('/api/posts/:id/comments', (req, res) => {
  const postId = parseInt(req.params.id);
  const post = posts.find(p => p.id === postId);

  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }

  const sortedComments = [...post.comments].sort((a, b) =>
    new Date(a.timestamp) - new Date(b.timestamp)
  );

  res.json(sortedComments);
});

/**
 * DELETE /api/posts/:id
 * Delete a post (for admin/dev purposes)
 */
app.delete('/api/posts/:id', (req, res) => {
  const postId = parseInt(req.params.id);
  const index = posts.findIndex(p => p.id === postId);

  if (index === -1) {
    return res.status(404).json({ error: 'Post not found' });
  }

  const deletedPost = posts.splice(index, 1);
  res.json(deletedPost[0]);
});

// ==================== Error Handling ====================

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

// ==================== Start Server ====================

app.listen(PORT, () => {
  console.log(`\n🚀 ThoughtDump server running on http://localhost:${PORT}`);
  console.log(`📝 Open your browser and go to http://localhost:${PORT}\n`);
});
