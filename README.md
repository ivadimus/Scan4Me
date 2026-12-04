# Scan4Me

Личный сканер документов для iPhone: скан → фильтры → PDF → подпись → отправка, плюс фото на документы и аватары.

## Как устроено

- `prototype/index.html`: весь интерфейс и логика (один файл). Правится здесь.
- **Нативное приложение** (Expo SDK 58, `src/`): оболочка с WebView, в которую вшит этот файл (`src/generated/prototypeHtml.ts`), плюс нативные мосты (`src/native/bridge.ts`):
  - камера-сканер Apple VisionKit (кнопка Camera);
  - сохранение и отправка через системное меню iOS;
  - цвет статус-бара под тему.
- **Веб-версия для телефона:** `docs/` на GitHub Pages (https://ivadimus.github.io/Scan4Me/).

## После правки прототипа

```bash
npm run build:html            # пересобрать вшитый файл для нативного приложения
python3 prototype/make_pages.py   # пересобрать docs/ для GitHub Pages
```

Дальше смотри [IOS_GUIDE.md](IOS_GUIDE.md): сборка на iPhone и путь в App Store.

Старая полностью нативная версия (экраны на React Native + Skia) осталась в истории git, коммит `99b5253`.
