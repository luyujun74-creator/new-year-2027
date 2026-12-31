# new-year-2027

一扇起雾的窗。对面有人先到了 2027，用手指在玻璃上写字；你随手画点什么，它会长出眼睛和腿。

- 成品：`index.html`、`night.jpg`、`dawn.jpg`，不请求任何外部地址，不收集数据，画的东西只在自己手机上。
- 改文案：改 `src/main.js` 开头的 `SAY`；有新字时把 hanzi-writer-data 解压到 `hz/`，运行 `python3 src/chars.py "全部用字"`，再运行 `python3 src/build.py`。
- 窗外夜景与日出由 `src/scene.py` 生成。

手写笔顺数据来自 [hanzi-writer-data](https://github.com/chanind/hanzi-writer-data)，见 `licenses/ARPHICPL.TXT`。
