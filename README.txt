BORSA ANALİZ PRO+ KURULUM
1) Tüm dosyaları aynı klasöre koyun, HTTPS ile yayınlayın (GitHub Pages, Netlify, Cloudflare Pages).
2) Cloudflare Worker: dash.cloudflare.com > Workers > Create > worker.js içeriğini yapıştırıp Deploy edin.
3) Uygulamayı bir kez şu adresle açın: https://siteniz/index.html?worker=https://SIZIN-WORKER.workers.dev
   (adres cihazda kaydedilir; kaldırmak için ?worker= boş verin)
4) Chrome/Android: "Yükle" çubuğu çıkar. iOS Safari: Paylaş > Ana Ekrana Ekle.
