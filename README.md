# new-year-2027

夜里的一棵树。手指划过，小灯一盏盏亮；全亮以后天亮，灯升上去挂成 2027。

- 成品：`index.html` 和六张 `.webp`，不请求任何外部地址，不收集数据。
- 改文案：改 `src/main.js` 开头的 `HELLO`、`LINES`、`WISH`，再运行 `python src/build.py ZhuqueFangsong-Regular.ttf`（需要 fonttools、brotli）。
- 树、草和灯位由 `src/tree.html` 在本机显卡渲染，天空与远山由 `src/comp.py` 合成。

字体：朱雀仿宋（OFL，见 `licenses/`）。配乐旋律：《友谊地久天长》，公有领域。
