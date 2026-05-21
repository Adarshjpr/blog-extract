// extract.js
import fs from 'fs';
import path from 'path';
import { JSDOM } from 'jsdom';
import { fileURLToPath } from 'url';

// __dirname equivalent for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Folders
const PAGES_DIR = path.join(__dirname, 'pages'); // HTML files
const OUT_PATH = path.join(__dirname, 'public', 'multiple_blogs_data.json'); // JSON output

// Starting date - yeh change kar sakte ho
const START_DATE = '2025-10-22';

function extractFromFile(filePath, id) {
  const html = fs.readFileSync(filePath, 'utf8'); 
  const dom = new JSDOM(html);
  const doc = dom.window.document;

  const get = (sel, attr) => {
    const el = doc.querySelector(sel);
    if (!el) return '';
    return attr ? el.getAttribute(attr) || '' : el.textContent || '';
  };

  // tags as array
  const tagsStr = get('#meta-keywords', 'content') || '';
  const tagsArr = tagsStr.split(',').map(t => t.trim()).filter(Boolean);

  // comments as number
  const commentsText = (doc.getElementById('comment')?.textContent || '0').trim();
  const commentsNum = parseInt(commentsText.replace(/\D/g,'')) || 0;

  // timeAgo text extract
  const timeAgoText = get('.editor-blog-year') || '';

  return {
    id,
    imgSrc: get('#preview-img', 'src') || '',
    tags: tagsArr,
    title: get('#dynamic-title') || '',
    link: (get('#canonical-link', 'href') || '').replace('https://uncodemy.com/blog/', ''),
    authorImg: get('.editor-blog-avatar-22', 'src') || '',
    authorName: get('.editor-blog-author-name') || '',
    timeAgo: timeAgoText,
    comments: commentsNum,
    readTime: (doc.getElementById('read')?.textContent || '').trim() || '',
    description: get('#og-description', 'content') || '',
    category: 'programming',
    featured: true
  };
}

// Calculate actual date based on starting date minus timeAgo days
function getCalculatedDateForBlog(blog) {
  const startDate = new Date(START_DATE);
  
  // Extract days from timeAgo text (e.g., "26 days ago" -> 26)
  const timeAgoMatch = blog.timeAgo.match(/(\d+)\s*(day|days)/i);
  const daysAgo = timeAgoMatch ? parseInt(timeAgoMatch[1]) : 0;
  
  // Starting date se days subtract karo
  const calculatedDate = new Date(startDate);
  calculatedDate.setDate(startDate.getDate() - daysAgo);
  
  const year = calculatedDate.getFullYear();
  const month = String(calculatedDate.getMonth() + 1).padStart(2, '0');
  const day = String(calculatedDate.getDate()).padStart(2, '0');
  
  return `${year}-${month}-${day}`;
}

function run() {
  const files = fs.readdirSync(PAGES_DIR)
    .filter(f => /\.html?$/i.test(f))
    .sort();
  const all = [];

  let id = 1768;
  files.forEach((f) => {
    const fp = path.join(PAGES_DIR, f);
    try {
      const data = extractFromFile(fp, id);
      all.push(data);
      id++;
    } catch (err) {
      console.error('Error parsing', f, err.message);
    }
  });

  // JavaScript object literal format with calculated timestamp
  const jsObjectLiteral = `{
  totalBlogs: ${all.length},
  extractedAt: "${new Date().toISOString()}",
  blogs: [
${all.map(blog => {
  const calculatedDate = getCalculatedDateForBlog(blog);
  return `    {
      id: ${blog.id},
      imgSrc: "${blog.imgSrc}",
      tags: [${blog.tags.map(tag => `"${tag}"`).join(', ')}],
      title: "${blog.title}",
      link: "${blog.link}",
      authorImg: "${blog.authorImg}",
      authorName: "${blog.authorName}",
      timeAgo: "${blog.timeAgo}",
      comments: ${blog.comments},
      readTime: "${blog.readTime}",
      description: "${blog.description}",
      category: "${blog.category}",
      featured: ${blog.featured},
      timestamp: new Date('${calculatedDate}').getTime()
    }`;
}).join(',\n')}
  ]
}`;

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, jsObjectLiteral, 'utf8');
  console.log(`Wrote ${all.length} blogs to ${OUT_PATH}`);
  
  // Debug info - calculation details
  console.log('\nDate Calculation Details:');
  console.log(`Starting Date: ${START_DATE}`);
  all.forEach(blog => {
    const calculatedDate = getCalculatedDateForBlog(blog);
    console.log(`ID ${blog.id}: "${blog.timeAgo}" -> ${calculatedDate}`);
  });
}

run();