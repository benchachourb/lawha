<div align="center">

# لوحة · Lawha

**نظّم مهامك بين ثلاثة أعمدة**<br>
A task board that stays in your browser

[![Tests](https://github.com/benchachourb/lawha/actions/workflows/tests.yml/badge.svg)](https://github.com/benchachourb/lawha/actions/workflows/tests.yml)

### [▶ جرّبه الآن · Try it](https://benchachourb.github.io/lawha/)

<img src="docs/home.png" width="250" alt="لوحة · Lawha"> <img src="docs/use.png" width="250" alt="لوحة · Lawha">

</div>

## ماذا يفعل

| | |
|---|---|
| **ثلاثة أعمدة** | للإنجاز، قيد العمل، منجزة، مع السحب والإفلات |
| **أولويات وآجال** | والمهام المتأخرة تظهر بالأحمر |
| **بحث وتراجع** | ومهامك تبقى في متصفحك |

## In English

- Three columns with drag and drop.
- Priorities, due dates and late tasks.
- Search and undo. Nothing is uploaded.

## كيف بُني · How it is built

Plain HTML, CSS and JavaScript with no build step and no library.

```text
index.html       الصفحة
src/app.js       الواجهة
src/board.js     عمليات المهام
assets/          التصميم والخطوط
tests/           الاختبارات
```

## التشغيل · Run

```bash
python3 -m http.server    # http://localhost:8000
npm test                  # Node 22
```

The IBM Plex font is under the OFL; its licence is in `assets/fonts/`.
