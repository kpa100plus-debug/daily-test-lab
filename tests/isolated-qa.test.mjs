import assert from 'node:assert/strict';
import test from 'node:test';
import {execFileSync} from 'node:child_process';
import {readFile,readdir,access} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

test('isolated QA build ignores live settings, denies external connections and is not indexable', async () => {
  execFileSync(process.execPath,['scripts/build.mjs','--isolated-qa'],{env:{...process.env,
    PUBLIC_SITE_URL:'https://dtlabkr.dpdns.org', SITE_BASE_PATH:'/production',
    FIREBASE_APP_CHECK_SITE_KEY:'intentionally_test_site_key_1234567890',
    GOOGLE_SITE_VERIFICATION:'testverification', GOOGLE_ANALYTICS_ID:'G-TEST12345',
    ADSENSE_CLIENT_ID:'ca-pub-123456789', ADSENSE_PUBLISHER_ID:'pub-123456789',
    ADSENSE_CONTENT_SLOT_ID:'12345', ADSENSE_RESULT_SLOT_ID:'23456', ADSENSE_FOOTER_SLOT_ID:'34567'
  }});
  const root=path.resolve('dist-qa');
  const meta=JSON.parse(await readFile(path.join(root,'build-meta.json'),'utf8'));
  assert.equal(meta.isolatedQa,true);
  assert.equal(meta.publicSiteUrl,'https://dtl-fixture.invalid');
  assert.equal(meta.indexableUrlCount,0);
  const {adSlots,...integrations}=meta.integrations;
  assert.ok(Object.values(integrations).every(v=>v===false));
  assert.ok(Object.values(adSlots).every(v=>v===false));
  const cfg=await import(pathToFileURL(path.join(root,'assets/js/firebase-config.js')));
  assert.deepEqual(cfg.firebaseConfig,{});
  assert.deepEqual(cfg.appCheckConfig,{});
  assert.equal(cfg.isFirebaseConfigured(),false);
  assert.equal(cfg.isAppCheckConfigured(),false);
  const host=await import(pathToFileURL(path.join(root,'assets/js/runtime-host.js')));
  assert.deepEqual(host.LIVE_SERVICE_HOSTS,[]);
  assert.equal(host.isLiveServiceHost('dtlabkr.dpdns.org'),false);
  assert.match(await readFile(path.join(root,'robots.txt'),'utf8'),/Disallow: \//);
  assert.doesNotMatch(await readFile(path.join(root,'sitemap.xml'),'utf8'),/<loc>/);
  const headers=await readFile(path.join(root,'_headers'),'utf8');
  assert.match(headers,/connect-src 'self'/);
  assert.match(headers,/X-Robots-Tag: noindex, nofollow/);
  await assert.rejects(access(path.join(root,'ads.txt')));
  const files=await readdir(root,{recursive:true,withFileTypes:true});
  let htmlCount=0;
  for(const f of files) {
    if(!f.isFile()||!f.name.endsWith('.html')) continue;
    htmlCount++;
    const html=await readFile(path.join(f.parentPath,f.name),'utf8');
    assert.match(html,/<meta name="robots" content="noindex,nofollow">/);
    if(/arcade\/(?:play|premium)$/.test(f.parentPath)) assert.match(html,/connect-src 'none'/);
    else assert.match(html,/connect-src 'self'/);
    assert.doesNotMatch(html,/<script[^>]+src="https?:\/\//i);
    assert.doesNotMatch(html,/ca-pub-123456789|G-TEST12345|testverification|intentionally_test_site_key/);
  }
  assert.ok(htmlCount>=79,htmlCount);
});
