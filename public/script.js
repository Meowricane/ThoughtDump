/**
 * ThoughtDump Frontend JavaScript
 * Handles all user interactions, API calls, and UI updates
 */

// ==================== Configuration ====================

const API_BASE_URL = 'http://localhost:3000/api';
const STORAGE_KEY_USERNAME = 'thoughtdump_username';
const STORAGE_KEY_DARKMODE = 'thoughtdump_darkmode';

// ==================== DOM Elements ====================

const postContentTextarea = document.getElementById('postContent');
const tagsInput = document.getElementById('tagsInput');
const submitBtn = document.getElementById('submitBtn');
const charCount = document.getElementById('charCount');
const userUsername = document.getElementById('userUsername');
const newUserBtn = document.getElementById('newUserBtn');
const postsContainer = document.getElementById('postsContainer');
const commentModal = document.getElementById('commentModal');
const closeModal = document.getElementById('closeModal');
const commentsContainer = document.getElementById('commentsContainer');
const commentContent = document.getElementById('commentContent');
const submitCommentBtn = document.getElementById('submitCommentBtn');
const commentUsername = document.getElementById('commentUsername');

// ==================== State Management ====================

let allPosts = [];
let currentPostId = null;
let userLikes = new Set(loadLikes());

// ==================== Initialization ====================

/**
 * Initialize the app on page load
 */
document.addEventListener('DOMContentLoaded', () => {
  initializeUser();
  initializeDarkMode();
  loadPosts();
  setupEventListeners();
});

/**
 * Initialize user with random anonymous username
 */
function initializeUser() {
  let username = localStorage.getItem(STORAGE_KEY_USERNAME);
  
  if (!username) {
    username = generateRandomUsername();
    localStorage.setItem(STORAGE_KEY_USERNAME, username);
  }
  
  userUsername.textContent = username;
  commentUsername.value = username;
}

/**
 * Generate a random anonymous username
 * Format: AdjNoun + 2-digit number
 */
function generateRandomUsername() {
  const adjectives = [
    'Happy', 'Quiet', 'Swift', 'Bright', 'Bold', 'Calm', 'Clever', 'Cool',
    'Eager', 'Friendly', 'Gentle', 'Grumpy', 'Happy', 'Smart', 'Strong', 'Brave',
    'Curious', 'Humble', 'Lively', 'Mighty', 'Noble', 'Proud', 'Quick', 'Witty'
  ];

  const nouns = [
    'Tiger', 'Penguin', 'Eagle', 'Fox', 'Wolf', 'Panda', 'Lion', 'Dolphin',
    'Phoenix', 'Raven', 'Owl', 'Dragon', 'Cheetah', 'Badger', 'Otter', 'Hawk',
    'Falcon', 'Lynx', 'Panther', 'Bear', 'Hare', 'Squirrel', 'Ant', 'Bee'
  ];

  const randomAdj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const randomNoun = nouns[Math.floor(Math.random() * nouns.length)];
  const randomNum = Math.floor(Math.random() * 100).toString().padStart(2, '0');

  return `Anon${randomAdj}${randomNoun}${randomNum}`;
}

/**
 * Initialize dark mode preference
 */
function initializeDarkMode() {
  const isDarkMode = localStorage.getItem(STORAGE_KEY_DARKMODE) === 'true';
  
  if (isDarkMode) {
    document.body.classList.add('dark-mode');
  }
}

/**
 * Toggle dark mode
 */
function toggleDarkMode() {
  const isDarkMode = document.body.classList.toggle('dark-mode');
  localStorage.setItem(STORAGE_KEY_DARKMODE, isDarkMode);
}

// ==================== Event Listeners ====================

/**
 * Setup all event listeners
 */
function setupEventListeners() {
  // Post creation
  submitBtn.addEventListener('click', createPost);
  postContentTextarea.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'Enter') {
      createPost();
    }
  });

  // Character counter
  postContentTextarea.addEventListener('input', updateCharCounter);

  // New user
  newUserBtn.addEventListener('click', generateNewUser);

  // Modal
  closeModal.addEventListener('click', closeCommentModal);
  submitCommentBtn.addEventListener('click', submitComment);

  // Click outside modal to close
  commentModal.addEventListener('click', (e) => {
    if (e.target === commentModal) {
      closeCommentModal();
    }
  });
}

// ==================== Character Counter ====================

/**
 * Update character count display
 */
function updateCharCounter() {
  charCount.textContent = postContentTextarea.value.length;
}

// ==================== Post Operations ====================

/**
 * Create a new post
 */
async function createPost() {
  const content = postContentTextarea.value.trim();
  const tagsText = tagsInput.value.trim();
  const username = localStorage.getItem(STORAGE_KEY_USERNAME);

  // Validation
  if (!content) {
    alert('Please write something!');
    postContentTextarea.focus();
    return;
  }

  if (content.length > 500) {
    alert('Your post exceeds 500 characters!');
    return;
  }

  // Parse tags
  const tags = tagsText
    ? tagsText.split(/\s+/).filter(tag => tag.startsWith('#'))
    : [];

  // Disable button during submission
  submitBtn.disabled = true;
  submitBtn.textContent = 'Posting...';

  try {
    const response = await fetch(`${API_BASE_URL}/posts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        content,
        username,
        tags
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create post');
    }

    // Clear form
    postContentTextarea.value = '';
    tagsInput.value = '';
    updateCharCounter();

    // Reload posts
    await loadPosts();

    // Scroll to top to see new post
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (error) {
    console.error('Error creating post:', error);
    alert('Failed to post: ' + error.message);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Post';
  }
}

/**
 * Load all posts from server
 */
async function loadPosts() {
  try {
    const response = await fetch(`${API_BASE_URL}/posts`);
    
    if (!response.ok) {
      throw new Error('Failed to load posts');
    }

    allPosts = await response.json();
    renderPosts();
  } catch (error) {
    console.error('Error loading posts:', error);
    postsContainer.innerHTML = '<div class="empty-state"><p>Failed to load posts. Please try refreshing.</p></div>';
  }
}

/**
 * Render all posts to the DOM
 */
function renderPosts() {
  if (!allPosts || allPosts.length === 0) {
    postsContainer.innerHTML = `
      <div class="empty-state">
        <p>No thoughts yet. Be the first to share!</p>
      </div>
    `;
    return;
  }

  postsContainer.innerHTML = allPosts.map(post => createPostElement(post)).join('');

  // Add event listeners to action buttons
  document.querySelectorAll('.like-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      likePost(btn.dataset.postId);
    });
  });

  document.querySelectorAll('.comment-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openCommentModal(btn.dataset.postId);
    });
  });

  document.querySelectorAll('.tag').forEach(tag => {
    tag.addEventListener('click', (e) => {
      e.stopPropagation();
      tagsInput.value += ' ' + tag.textContent;
      postContentTextarea.focus();
    });
  });
}

/**
 * Create HTML element for a single post
 */
function createPostElement(post) {
  const timeSince = getTimeSince(post.timestamp);
  const isLiked = userLikes.has(post.id);
  const tagsHtml = post.tags
    ? post.tags.map(tag => `<span class="tag">${tag}</span>`).join('')
    : '';

  return `
    <div class="post" data-post-id="${post.id}">
      <div class="post-header">
        <span class="post-username">${escapeHtml(post.username)}</span>
        <span class="post-time">${timeSince}</span>
      </div>
      <div class="post-content">${escapeHtml(post.content)}</div>
      ${tagsHtml ? `<div class="post-tags">${tagsHtml}</div>` : ''}
      <div class="post-actions">
        <button class="action-btn like-btn ${isLiked ? 'liked' : ''}" data-post-id="${post.id}">
          <span>❤️</span>
          <span class="like-count">${post.likes}</span>
        </button>
        <button class="action-btn comment-btn" data-post-id="${post.id}">
          <span>💬</span>
          <span>${post.comments ? post.comments.length : 0}</span>
        </button>
        <button class="action-btn share-btn" data-post-id="${post.id}">
          <span>📤</span>
          <span>Share</span>
        </button>
      </div>
    </div>
  `;
}

// ==================== Like System ====================

/**
 * Like a post
 */
async function likePost(postId) {
  postId = parseInt(postId);
  
  if (userLikes.has(postId)) {
    alert('You already liked this post!');
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/posts/${postId}/like`, {
      method: 'PUT'
    });

    if (!response.ok) {
      throw new Error('Failed to like post');
    }

    userLikes.add(postId);
    saveLikes();
    
    // Update the specific post
    const post = allPosts.find(p => p.id === postId);
    if (post) {
      post.likes += 1;
      renderPosts();
    }
  } catch (error) {
    console.error('Error liking post:', error);
    alert('Failed to like post');
  }
}

/**
 * Save likes to localStorage
 */
function saveLikes() {
  localStorage.setItem('thoughtdump_likes', JSON.stringify(Array.from(userLikes)));
}

/**
 * Load likes from localStorage
 */
function loadLikes() {
  const stored = localStorage.getItem('thoughtdump_likes');
  return stored ? JSON.parse(stored) : [];
}

// ==================== Comments System ====================

/**
 * Open comment modal for a post
 */
async function openCommentModal(postId) {
  currentPostId = parseInt(postId);
  commentModal.classList.remove('hidden');
  commentUsername.value = localStorage.getItem(STORAGE_KEY_USERNAME);
  
  await loadComments();
}

/**
 * Close comment modal
 */
function closeCommentModal() {
  commentModal.classList.add('hidden');
  commentContent.value = '';
  currentPostId = null;
}

/**
 * Load comments for the current post
 */
async function loadComments() {
  try {
    const response = await fetch(`${API_BASE_URL}/posts/${currentPostId}/comments`);
    
    if (!response.ok) {
      throw new Error('Failed to load comments');
    }

    const comments = await response.json();
    renderComments(comments);
  } catch (error) {
    console.error('Error loading comments:', error);
    commentsContainer.innerHTML = '<div class="no-comments">Failed to load comments</div>';
  }
}

/**
 * Render comments to the modal
 */
function renderComments(comments) {
  if (!comments || comments.length === 0) {
    commentsContainer.innerHTML = '<div class="no-comments">No comments yet. Be first to comment!</div>';
    return;
  }

  commentsContainer.innerHTML = comments
    .map(comment => `
      <div class="comment">
        <div class="comment-username">${escapeHtml(comment.username)}</div>
        <div class="comment-content">${escapeHtml(comment.content)}</div>
        <div class="comment-time">${getTimeSince(comment.timestamp)}</div>
      </div>
    `)
    .join('');
}

/**
 * Submit a new comment
 */
async function submitComment() {
  const content = commentContent.value.trim();
  const username = commentUsername.value;

  if (!content) {
    alert('Please write a comment!');
    commentContent.focus();
    return;
  }

  submitCommentBtn.disabled = true;
  submitCommentBtn.textContent = 'Posting...';

  try {
    const response = await fetch(`${API_BASE_URL}/posts/${currentPostId}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        content,
        username
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to post comment');
    }

    commentContent.value = '';
    await loadComments();
    
    // Update post count
    const post = allPosts.find(p => p.id === currentPostId);
    if (post && post.comments) {
      post.comments.push(await response.json());
    }
    
    renderPosts();
  } catch (error) {
    console.error('Error submitting comment:', error);
    alert('Failed to post comment: ' + error.message);
  } finally {
    submitCommentBtn.disabled = false;
    submitCommentBtn.textContent = 'Comment';
  }
}

// ==================== User Management ====================

/**
 * Generate a new anonymous identity
 */
function generateNewUser() {
  const newUsername = generateRandomUsername();
  localStorage.setItem(STORAGE_KEY_USERNAME, newUsername);
  userUsername.textContent = newUsername;
  commentUsername.value = newUsername;
  
  // Clear likes for new user
  userLikes.clear();
  saveLikes();
  
  console.log(`✨ New identity: ${newUsername}`);
}

// ==================== Utility Functions ====================

/**
 * Get time elapsed since a timestamp
 */
function getTimeSince(timestamp) {
  const now = new Date();
  const then = new Date(timestamp);
  const secondsAgo = Math.floor((now - then) / 1000);

  if (secondsAgo < 60) return 'just now';
  if (secondsAgo < 3600) return `${Math.floor(secondsAgo / 60)}m ago`;
  if (secondsAgo < 86400) return `${Math.floor(secondsAgo / 3600)}h ago`;
  if (secondsAgo < 604800) return `${Math.floor(secondsAgo / 86400)}d ago`;
  
  return then.toLocaleDateString();
}

/**
 * Escape HTML special characters to prevent XSS
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ==================== Make functions globally accessible ====================

window.toggleDarkMode = toggleDarkMode;
