import fs from 'fs';
import path from 'path';

const CONFIG = {
  host: 'taptotool.com',
  key: 'fd8f64d204674a1ea2a4df981281f642',
  sitemapPath: './dist/sitemap-index.xml',
  cachePath: './.indexnow-sent.json',
  testMode: false
};

function extractLocs(xmlContent) {
  return [...xmlContent.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1].trim());
}

function collectPageUrlsFromSitemap(sitemapPath) {
  if (!fs.existsSync(sitemapPath)) {
    throw new Error(`Arquivo sitemap não encontrado em ${sitemapPath}. Rode 'npm run build' primeiro para gerar a pasta dist.`);
  }

  const rootContent = fs.readFileSync(sitemapPath, 'utf8');
  const rootLocs = extractLocs(rootContent);
  const baseDir = path.dirname(sitemapPath);
  const pageUrls = [];

  for (const loc of rootLocs) {
    if (loc.endsWith('.xml')) {
      const subFileName = path.basename(new URL(loc).pathname);
      const subFilePath = path.join(baseDir, subFileName);

      if (!fs.existsSync(subFilePath)) {
        console.warn(`⚠️ Sub-sitemap não encontrado no disco: ${subFilePath}`);
        continue;
      }

      const subContent = fs.readFileSync(subFilePath, 'utf8');
      const subLocs = extractLocs(subContent).filter(url => !url.endsWith('.xml'));
      pageUrls.push(...subLocs);
    } else {
      pageUrls.push(loc);
    }
  }

  return pageUrls;
}

function loadSentUrls(cachePath) {
  if (!fs.existsSync(cachePath)) {
    return new Set();
  }

  try {
    const raw = fs.readFileSync(cachePath, 'utf8');
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch (err) {
    console.warn("⚠️ Cache corrompido ou ilegível, iniciando vazio:", err.message);
    return new Set();
  }
}

function saveSentUrls(cachePath, sentSet) {
  fs.writeFileSync(cachePath, JSON.stringify([...sentSet], null, 2), 'utf8');
}

async function run() {
  console.log(`🚀 Iniciando script IndexNow (Modo de Teste: ${CONFIG.testMode})`);

  let allUrls = [];
  try {
    allUrls = collectPageUrlsFromSitemap(CONFIG.sitemapPath);
  } catch (err) {
    console.error("❌ Erro:", err.message);
    return;
  }

  if (allUrls.length === 0) {
    console.warn("⚠️ Nenhuma URL de página encontrada nos sitemaps.");
    return;
  }

  const sentUrls = loadSentUrls(CONFIG.cachePath);
  const uniqueUrls = [...new Set(allUrls)];
  const newUrls = uniqueUrls.filter(url => !sentUrls.has(url));

  console.log(`🔗 Total de páginas nos sitemaps: ${uniqueUrls.length} | Novas para enviar: ${newUrls.length}`);

  if (newUrls.length === 0) {
    console.log("✨ Nenhuma URL nova encontrada. Nada para enviar!");
    return;
  }

  const data = {
    host: CONFIG.host,
    key: CONFIG.key,
    keyLocation: `https://${CONFIG.host}/${CONFIG.key}.txt`,
    urlList: newUrls
  };

  if (CONFIG.testMode) {
    console.log("--- MODO DE TESTE ATIVO (cache NÃO será alterado) ---");
    console.log(JSON.stringify(data, null, 2));
    console.log("----------------------------------------------------");
    console.log("✅ Teste concluído. Mude 'testMode' para false para enviar e salvar no cache.");
    return;
  }

  try {
    const response = await fetch('https://www.bing.com/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(data)
    });

    if (response.ok) {
      newUrls.forEach(url => sentUrls.add(url));
      saveSentUrls(CONFIG.cachePath, sentUrls);
      console.log(`✅ Sucesso! ${newUrls.length} novas URLs enviadas e salvas no cache.`);
    } else {
      const errorText = await response.text();
      console.error(`❌ Erro na API (Status ${response.status}):`, errorText);
    }
  } catch (err) {
    console.error("❌ Erro ao fazer o fetch:", err);
  }
}

run();