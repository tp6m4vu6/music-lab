import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const readJson = async (path) => JSON.parse(await readFile(new URL(path, root), 'utf8'));
const articles = await readJson('content/articles.json');
const knowledge = await readJson('content/knowledge.json');
const errors = [];

function requireFields(item, fields, label) {
  for (const field of fields) {
    if (item[field] === undefined || item[field] === null || item[field] === '') {
      errors.push(`${label} 缺少 ${field}`);
    }
  }
}

function checkUnique(items, label) {
  const seen = new Set();
  for (const item of items) {
    if (seen.has(item.id)) errors.push(`${label} ID 重複：${item.id}`);
    seen.add(item.id);
  }
  return seen;
}

if (!Array.isArray(articles)) errors.push('articles.json 必須是陣列');
if (!Array.isArray(knowledge)) errors.push('knowledge.json 必須是陣列');

const articleIds = checkUnique(articles, '教材');
checkUnique(knowledge, '知識卡');

for (const article of articles) {
  requireFields(article, ['id', 'title', 'category', 'tags', 'summary', 'body', 'sourceType'], `教材 ${article.id || '(無 id)'}`);
  if (!Array.isArray(article.tags)) errors.push(`教材 ${article.id} tags 必須是陣列`);
  for (const relatedId of article.relatedIds || []) {
    if (!articleIds.has(relatedId)) errors.push(`教材 ${article.id} relatedIds 找不到 ${relatedId}`);
  }
}

for (const card of knowledge) {
  requireFields(card, ['id', 'category', 'type', 'title', 'summary', 'emotion', 'application', 'practicePrompt', 'status', 'sourceArticleId', 'tags'], `知識卡 ${card.id || '(無 id)'}`);
  if (!articleIds.has(card.sourceArticleId)) errors.push(`知識卡 ${card.id} 來源教材不存在：${card.sourceArticleId}`);
  if (typeof card.usedInOwnWork !== 'boolean') errors.push(`知識卡 ${card.id} usedInOwnWork 必須是 boolean`);
  if (!Number.isInteger(card.useCount) || card.useCount < 0) errors.push(`知識卡 ${card.id} useCount 必須是非負整數`);
  if (card.usedInOwnWork && card.useCount < 1) errors.push(`知識卡 ${card.id} 已用進作品但 useCount 小於 1`);
  if (card.lastUsedAt !== null && !/^\d{4}-\d{2}-\d{2}$/.test(card.lastUsedAt || '')) {
    errors.push(`知識卡 ${card.id} lastUsedAt 必須是 YYYY-MM-DD 或 null`);
  }
}

if (errors.length) {
  console.error('Music Lab content validation failed:');
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Music Lab content OK: ${articles.length} articles, ${knowledge.length} knowledge cards.`);
