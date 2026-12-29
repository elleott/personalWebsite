// blog.js — renders blog posts (from posts.js) into blog.html.
const postsList = document.getElementById('posts-list');

function renderTags(tags) {
  return tags.map(tag => `<span class="post-tag">${tag}</span>`).join('');
}

function renderPost(post) {
  return `
    <article class="post-card" id="${post.id}">
      <div class="post-header">
        <div class="post-meta">
          <span class="post-date">${post.date}</span>
          ${renderTags(post.tags)}
        </div>
        <h2 class="post-title">${post.title}</h2>
      </div>
      <div class="post-body">
        ${post.body}
        <p class="post-sig">— ${post.sig}</p>
      </div>
    </article>
  `;
}

if (postsList) {
  const sortedPosts = [...posts].sort((a, b) => new Date(b.date) - new Date(a.date));
  postsList.innerHTML = sortedPosts.map(renderPost).join('');
}
