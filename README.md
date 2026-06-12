# NexusVault — Django dizayniga birga-bir yaqin HTML/CSS/JS versiya

Ishga tushirish: `index.html` ni brauzerda oching.

Nimalar saqlandi:
- Original Django `templates` dizayni, inline style’lari va `style.css` saqlandi.
- Sahifa strukturasi alohida HTML fayllar ko‘rinishida berildi: `index.html`, `products.html`, `product_detail_*.html`, `blog.html`, `blog_detail_*.html`, `contact.html`, `login.html`, `register.html`, `wishlist.html`.
- Original `media` rasmlar/fayllar ko‘chirildi.
- Backenddagi login/register/logout, wishlist, download count, contact, PC profile, AI search va system check JavaScript/localStorage orqali almashtirildi.

Cheklov: sof HTML/CSS/JS server database, Django admin, email reset/verify va server session’ni haqiqiy backend kabi 1:1 bajara olmaydi. Shuning uchun bular brauzer localStorage orqali ishlaydi.


UPDATE: Auth, wishlist, downloads, AI search, PC profile, recommendations, system check, forgot/reset password and contact forms are implemented in js/static-runtime.js using localStorage and static JSON data. Demo user: demo@nexus.local / demo12345


## 2026-06-12 auth/css tuzatish
- `login.html` va `register.html` Django form fieldlari bilan bir xil `name/id/class`larda qayta yig‘ildi.
- Bo‘sh input muammosi tuzatildi: email/parol/first_name/password1/password2 endi real input sifatida chiqadi.
- `css/auth-fix.css` auth sahifalari uchun layout tuzatishlarini qo‘shadi.
- `css/fontawesome-fallback.css` internet bo‘lmasa ham ikonka joylari buzilmasligi uchun minimal fallback beradi.
- `js/auth-runtime.js` real-time validation, error ko‘rsatish va password show/hide ni qo‘shadi.


## Download button update
- Hamma product card va product detail sahifalariga ishlaydigan Download tugmasi qo'shildi.
- Har bir tugma `media/games/*.zip` ichidagi mos demo paketni yuklaydi.
- Bosilganda download count localStorage'da oshadi va `muvaffaqiyatli yuklandi` xabari chiqadi.
- Demo paketlar haqiqiy tijoriy o'yin fayllari emas; statik loyiha funksiyasini tekshirish uchun xavfsiz placeholder package.
