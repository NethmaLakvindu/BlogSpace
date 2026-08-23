/* blog.js – Single blog post view */

document.addEventListener('DOMContentLoaded', async () => {
  renderNav();

  const params = new URLSearchParams(window.location.search);
  const id     = params.get('id');

  if (!id) {
    window.location.href = 'index.html';
    return;
  }

  await loadPost(id);
  setupModal();
});

async function loadPost(id) {
  const container = document.getElementById('blog-container');

  try {
    const res  = await fetch(`${API_BASE}/blogs/show.php?id=${id}`, { credentials: 'include' });
    const data = await res.json();

    if (!res.ok || !data.post) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="icon">🔍</div>
          <h3>Post not found</h3>
          <p>This post may have been deleted.</p>
          <a href="index.html" class="btn btn-secondary" style="margin-top:1rem">← Back to Home</a>
        </div>`;
      return;
    }

    const post    = data.post;
    const user    = getUser();
    const isOwner = user && Number(user.user_id) === Number(post.user_id);

    document.title = `${post.title} – BlogSpace`;

    container.innerHTML = `
      <div class="blog-view">
        <a href="index.html" class="btn btn-ghost btn-sm" style="margin-bottom:1.5rem">← All Posts</a>
        <div class="blog-view-header">
          <h1 class="blog-view-title">${escHtml(post.title)}</h1>
          <div class="blog-view-meta">
            <span class="author-badge">${escHtml(post.username)}</span>
            <span>·</span>
            <span>${formatDate(post.created_at)}</span>
            ${post.updated_at && post.updated_at !== post.created_at
              ? `<span>· Updated ${formatDate(post.updated_at)}</span>` : ''}
          </div>
        </div>
        <div class="divider"></div>
        <div class="blog-view-content">${escHtml(post.content)}</div>
        ${isOwner ? `
        <div class="blog-view-actions">
          <a href="editor.html?id=${post.id}" class="btn btn-secondary">✏️ Edit</a>
          <button id="delete-btn" class="btn btn-danger">🗑️ Delete</button>
        </div>` : ''}
      </div>`;

    if (isOwner) {
      document.getElementById('delete-btn').addEventListener('click', () => {
        openModal(post.id);
      });
    }

  } catch (err) {
    container.innerHTML = '<p style="color:var(--danger)">Failed to load post.</p>';
  }
}

/* ---- Confirm delete modal ---- */
function setupModal() {
  const overlay = document.getElementById('modal-overlay');
  const cancelBtn = document.getElementById('modal-cancel');
  const confirmBtn = document.getElementById('modal-confirm');

  cancelBtn.addEventListener('click', () => overlay.classList.remove('show'));
  overlay.addEventListener('click', e => {
    if (e.target === overlay) overlay.classList.remove('show');
  });

  confirmBtn.addEventListener('click', async () => {
    const id = confirmBtn.dataset.postId;
    confirmBtn.disabled = true;
    confirmBtn.textContent = 'Deleting…';

    try {
      const res  = await fetch(`${API_BASE}/blogs/delete.php?id=${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = await res.json();

      if (res.ok) {
        showToast('Post deleted.', 'success');
        setTimeout(() => window.location.href = 'index.html', 1000);
      } else {
        showToast(data.error || 'Delete failed.', 'error');
        overlay.classList.remove('show');
        confirmBtn.disabled = false;
        confirmBtn.textContent = 'Delete';
      }
    } catch {
      showToast('Network error.', 'error');
      overlay.classList.remove('show');
      confirmBtn.disabled = false;
      confirmBtn.textContent = 'Delete';
    }
  });
}

function openModal(postId) {
  const confirmBtn = document.getElementById('modal-confirm');
  confirmBtn.dataset.postId = postId;
  document.getElementById('modal-overlay').classList.add('show');
}
