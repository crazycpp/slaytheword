# 词境远征 / Slay the Word

一款免费英语词汇冒险游戏。每回合从防御、物理攻击、魔法攻击、治疗中选一张牌，答对词汇题才会发动。读懂敌人的预告，用遗物搭配自己的打法，走完三章远征。

[在手机或电脑上免费试玩](https://crazycpp.github.io/slaytheword/)

- 开始前可以选择人教版整册词库，或高中、大学英语四级、六级、托福专项。答题和复习支持英文朗读。
- 进度和学习记录保存在当前浏览器。回到同一网址，点「继续游戏」即可恢复冒险。

## 本地运行

在项目根目录运行 `python3 -m http.server 8000`，在浏览器打开 `http://localhost:8000/`。

运行 `npm test` 检查战斗、词库和遗物规则。移动端回归需要先运行 `npm ci` 和 `npx playwright install chromium`，再运行 `npm run test:mobile`。

推送到 `main` 后，GitHub Actions 会运行规则和移动端测试。通过后自动部署 GitHub Pages。

游戏代码采用 [MIT](LICENSE)。词库和游戏美术的来源见 [内容来源与许可](THIRD_PARTY_NOTICES.md)。游戏机制和设计目标见 [游戏设计文档](GDD.md)。
