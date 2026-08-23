/* home.js – Fetches and renders all blog posts on index.html */

document.addEventListener('DOMContentLoaded', async () => {
  renderNav();
  await loadPosts();
});

async function loadPosts() {
  const grid    = document.getElementById('blog-grid');
  const spinner = document.getElementById('spinner');

  try {
    const res  = await fetch(`${API_BASE}/blogs/index.php`, { credentials: 'include' });
    const data = await res.json();

    if (spinner) spinner.style.display = 'none';

    if (!data.posts || data.posts.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1">
          <div class="icon">📝</div>
          <h3>No posts yet</h3>
          <p>Be the first to share something!</p>
          ${isLoggedIn() ? '<a href="editor.html" class="btn btn-primary btn-lg" style="margin-top:1.2rem">Write a Post</a>' : ''}
        </div>`;
      return;
    }

    grid.innerHTML = data.posts.map(post => `
      <article class="blog-card" onclick="window.location.href='blog.html?id=${post.id}'" role="button" tabindex="0">
        <div class="blog-card-title">${escHtml(post.title)}</div>
        <p class="blog-card-excerpt">${escHtml(post.content)}</p>
        <div class="blog-card-meta">
          <span class="author">${escHtml(post.username)}</span>
          <span class="dot"></span>
          <span>${formatDate(post.created_at)}</span>
        </div>
      </article>
    `).join('');

    // keyboard accessibility for cards
    grid.querySelectorAll('.blog-card').forEach(card => {
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') card.click();
      });
    });

  } catch (err) {
    if (spinner) spinner.style.display = 'none';
    grid.innerHTML = '<p style="color:var(--danger);grid-column:1/-1">Failed to load posts. Please try again.</p>';
  }
}
