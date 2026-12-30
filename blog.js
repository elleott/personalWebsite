const postsList = document.getElementById('posts-list');

function renderPost(post) {
  return `
    <article class="post-card" id="${post.id}">
      <div class="post-header">
        <span class="frame-inset" aria-hidden="true"></span>
        <span class="frame-diamond d1" aria-hidden="true"></span>
        <span class="frame-diamond d2" aria-hidden="true"></span>
        <span class="frame-diamond d3" aria-hidden="true"></span>
        <span class="frame-diamond d4" aria-hidden="true"></span>
        <p class="post-meta">
          <span class="post-date">${post.date}</span>
          <span class="post-tags">${post.tags.join(' · ')}</span>
        </p>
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
