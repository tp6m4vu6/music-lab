import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const readJson = async (path) => JSON.parse(await readFile(new URL(path, root), 'utf8'));
const articles = await readJson('content/articles.json');
const knowledge = await readJson('content/knowledge.json');
const genreMap = await readJson('content/genres.json');
const theoryMap = await readJson('content/theory-map.json');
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

const genreIds = checkUnique(genreMap.genres || [], '曲風節點');
for (const genre of genreMap.genres || []) {
  requireFields(genre, ['id', 'name', 'type', 'origin', 'style', 'elements', 'priority', 'tags', 'galaxy'], `曲風 ${genre.id || '(無 id)'}`);
  if (!Array.isArray(genre.elements) || !Array.isArray(genre.tags)) errors.push(`曲風 ${genre.id} elements/tags 必須是陣列`);
  if (genre.galaxy && (!Number.isFinite(genre.galaxy.x) || !Number.isFinite(genre.galaxy.y))) errors.push(`曲風 ${genre.id} 星系座標不完整`);
}
const relationPairs = new Map();
for (const [kind, relations] of Object.entries(genreMap.relations || {})) {
  for (const relation of relations) {
    if (!genreIds.has(relation.from) || !genreIds.has(relation.to)) errors.push(`曲風關係 ${kind} 找不到節點：${relation.from} → ${relation.to}`);
    if (relation.from === relation.to) errors.push(`曲風關係 ${kind} 不可指向自己：${relation.from}`);
    const pair = [relation.from, relation.to].sort().join('|');
    if (relationPairs.has(pair)) errors.push(`曲風關係重複或分類矛盾：${pair}（${relationPairs.get(pair)} / ${kind}）`);
    relationPairs.set(pair, kind);
  }
}
const evolutionIds = checkUnique(genreMap.evolution?.nodes || [], '演化節點');
const eraIds = new Set((genreMap.evolution?.eras || []).map(era => era.id));
for (const node of genreMap.evolution?.nodes || []) if (!eraIds.has(node.era)) errors.push(`演化節點 ${node.id} 年代不存在：${node.era}`);
const evolutionNodeById = new Map((genreMap.evolution?.nodes || []).map(node => [node.id, node]));
const eraOrder = new Map((genreMap.evolution?.eras || []).map((era, index) => [era.id, index]));
const evolutionPairs = new Set();
for (const edge of genreMap.evolution?.edges || []) {
  if (!evolutionIds.has(edge.from) || !evolutionIds.has(edge.to)) errors.push(`演化關係找不到節點：${edge.from} → ${edge.to}`);
  if (edge.from === edge.to) errors.push(`演化關係不可指向自己：${edge.from}`);
  const pair = `${edge.from}|${edge.to}`;
  if (evolutionPairs.has(pair)) errors.push(`演化關係重複：${pair}`);
  evolutionPairs.add(pair);
  const fromEra = eraOrder.get(evolutionNodeById.get(edge.from)?.era);
  const toEra = eraOrder.get(evolutionNodeById.get(edge.to)?.era);
  if (fromEra > toEra) errors.push(`演化關係年代倒置：${edge.from} → ${edge.to}`);
}
checkUnique(theoryMap.categories || [], '理論分類');
for (const category of theoryMap.categories || []) {
  requireFields(category, ['id', 'name', 'concepts'], `理論分類 ${category.id || '(無 id)'}`);
  if (!Array.isArray(category.concepts) || !category.concepts.length) errors.push(`理論分類 ${category.id} concepts 不可為空`);
}
if ((theoryMap.circleOfFifths?.keys || []).length !== 12) errors.push('五度圈必須有 12 個調性位置');

if (errors.length) {
  console.error('Music Lab content validation failed:');
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Music Lab content OK: ${articles.length} articles, ${knowledge.length} knowledge cards, ${genreMap.genres.length} genre nodes, ${theoryMap.categories.length} theory categories.`);
