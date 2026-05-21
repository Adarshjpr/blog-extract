(async () => {
  const resp = await fetch('multiple_blogs_data.json');
  if (!resp.ok) {
    document.getElementById('cards').innerText = 'Could not load data.';
    return;
  }

  const data = await resp.json();
  document.getElementById('count').innerText = `${data.totalBlogs} blogs extracted at ${data.extractedAt}`;
  const container = document.getElementById('cards');

  data.blogs.forEach(b => {
    const div = document.createElement('div');
    div.className = 'card';
    div.innerHTML = `
      <img class="thumb" src="${b.imgSrc || 'https://via.placeholder.com/600x300?text=no+image'}" alt="">
      <div class="title">${b.title || 'No title'}</div>
      <div class="tags">${b.tags.map(t => `<span>${t}</span>`).join('')}</div>
      <div class="meta">${b.authorName || ''} • ${b.timeAgo || ''} • ${b.readTime || ''} • ${b.comments} comments</div>
      <p>${(b.description || '').slice(0,140)}${b.description && b.description.length>140 ? '...' : ''}</p>
      <a href="${b.link ? '/blog/'+b.link : '#'}">Open Blog</a>
    `;
    container.appendChild(div);
  });
})();
