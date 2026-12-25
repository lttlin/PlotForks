# PlotForks

渡船的故事写了四个结局，读者为什么只能走到三个？

[English](README.md)  ·  [通往隐秘海湾 ↗](https://lttlin.github.io/PlotForks/)

![分支故事试玩与检查](docs/preview.zh.png)

## 通往隐秘海湾

1. 在示例里找「隐秘海湾」，没有任何选项指向它。
2. 在「甲板」那一行末尾加上「，隐秘海湾」。
3. 依次选「上船」「甲板」「隐秘海湾」，警告消失。

## 试一个死循环

第一行写 A → B，第二行写 B → A。再写一行 C，并让 B 也能到 C。

### 什么算结局？

没有后续选项的场景就是结局。第一行是起点。 最多 32 个不同场景。下载纯文本，之后粘贴回来继续写。

## 本地运行

浏览器打开 \`index.html\` 即可。使用 Node.js 22 或更新版本可以运行 \`npm test\` 检查核心逻辑，或用 \`npm run build\` 生成静态目录 \`dist/\`。无需安装依赖。

灵感来自 [tt-a1i/archify](https://github.com/tt-a1i/archify)。本项目的实现和示例均独立编写。

[图文指南](https://lttlin.github.io/zh/tools/plotforks/) · [MIT](LICENSE)
