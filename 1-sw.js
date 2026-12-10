/* عامل خدمة بسيط: يخزّن هيكل التطبيق بس (الصفحة والأيقونات والمانيفست)
   عشان التطبيق يفتح من الشاشة الرئيسية ولو النت قطع.
   بيانات المهام والأسعار وكل حاجة جاية من الـ API مش بتتخزن هنا نهائي. */
var CACHE = 'mytasks-shell-v1';
var SHELL = ['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png'];

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(SHELL);}).then(function(){return self.skipWaiting();}));
});

self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));
});

self.addEventListener('fetch', function(e){
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   /* أي حاجة برّا الموقع (الـ API) تروح للنت مباشرة */

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(function(res){
        var copy = res.clone();
        caches.open(CACHE).then(function(c){c.put('./index.html', copy);});
        return res;
      }).catch(function(){ return caches.match('./index.html'); })
    );
    return;
  }

  e.respondWith(caches.match(req).then(function(hit){ return hit || fetch(req); }));
});
