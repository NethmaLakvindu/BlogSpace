/* editor.js – Create or edit a blog post */

document.addEventListener('DOMContentLoaded', async () => {
  renderNav();

  // Must be logged in
  if (!isLoggedIn()) {
    window.location.href = 'login.html';
    return;
  }

  const params  = new URLSearchParams(window.location.search);
  const editId  = params.get('id');
  const isEdit  = !!editId;

  // Update page title
  document.getElementById('page-title').textContent = isEdit ? 'Edit Post' : 'New Post';
  document.getElementById('submit-btn').textContent  = isEdit ? 'Update Post' : 'Publish Post';

  if (isEdit) {
    await loadPostForEdit(editId);
  }

  document.getElementById('blog-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    await handleSubmit(isEdit, editId);
  });
});

async function loadPostForEdit(id) {
  try {
    const res  = await fetch(`${API_BASE}/blogs/show.php?id=${id}`, { credentials: 'include' });
    const data = await res.json();

    if (!res.ok || !data.post) {
      showToast('Post not found.', 'error');
      window.location.href = 'index.html';
      return;
    }

    const post = data.post;
    const user = getUser();

    // Ownership check (server will also enforce this)
    if (Number(user?.user_id) !== Number(post.user_id)) {
      showToast('You can only edit your own posts.', 'error');
      window.location.href = 'index.html';
      return;
    }

    document.getElementById('title-input').value   = post.title;
    document.getElementById('content-input').value = post.content;
  } catch {
    showToast('Failed to load post.', 'error');
  }
}

async function handleSubmit(isEdit, editId) {
  const title   = document.getElementById('title-input').value.trim();
  const content = document.getElementById('content-input').value.trim();

  hideAlert('form-alert');

  if (!title) { showAlert('form-alert', 'Title is required.'); return; }
  if (!content) { showAlert('form-alert', 'Content is required.'); return; }

  const btn = document.getElementById('submit-btn');
  btn.disabled = true;
  btn.textContent = isEdit ? 'Updating…' : 'Publishing…';

  try {
    let res, data;

    if (isEdit) {
      res  = await fetch(`${API_BASE}/blogs/update.php?id=${editId}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content }),
      });
    } else {
      res  = await fetch(`${API_BASE}/blogs/create.php`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content }),
      });
    }

    data = await res.json();

    if (res.ok) {
      showToast(isEdit ? 'Post updated!' : 'Post published!', 'success');
      const postId = isEdit ? editId : data.id;
      setTimeout(() => window.location.href = `blog.html?id=${postId}`, 900);
    } else {
      showAlert('form-alert', data.error || 'Something went wrong.');
      btn.disabled    = false;
      btn.textContent = isEdit ? 'Update Post' : 'Publish Post';
    }
  } catch {
    showAlert('form-alert', 'Network error. Please try again.');
    btn.disabled    = false;
    btn.textContent = isEdit ? 'Update Post' : 'Publish Post';
  }
}
