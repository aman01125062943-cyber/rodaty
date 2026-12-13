# خطوات النشر (Deploy)

## نشر تغيير
```bash
git checkout main
git pull
# اعمل تعديلاتك
# ١) غيّر رقم الإصدار في index.html و sw.js (شوف README → إصدار جديد)
grep -c "?v=" index.html     # لازم كلهم نفس الرقم
git add -A
git commit -m "وصف التغيير"
git push origin main
```
GitHub Pages بيبني من `main` تلقائيًا. استنى دقيقة، وبعدين:
```bash
curl -s "https://aminkhaled054-byte.github.io/rodaty/index.html?cb=$(date +%s)" | grep "ASSET_V"
```

## تتأكد إن الكاش اتجدد
افتح الصفحة في متصفح ببروفايل نضيف (أو Incognito) → DevTools → Application → Service Workers/Cache Storage: لازم تشوف `rodaty-vNNN` الجديدة.

## ترجع لنسخة قديمة
```bash
git log --oneline -10
git revert <commit>
git push origin main
```

## تشغيل محلي
```bash
python3 -m http.server 8080
```
