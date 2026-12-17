# 雾隐山 · Wuyin Mountain

**简体中文** · [English](README.en.md)　｜　[开始游戏](https://chaojizhinengti.github.io/Wuyin-Mountain/) · [看 38 秒实机短片](https://chaojizhinengti.github.io/Wuyin-Mountain/trailer/?lang=zh) · [下载离线版](https://github.com/chaojizhinengti/Wuyin-Mountain/releases/download/v1.0.0/Wuyin-Mountain-v1.0.0.zip)

[![雾隐山 · 两枚燕印，远山和瀑布下的一座客栈](media/wuyin.jpg)](https://chaojizhinengti.github.io/Wuyin-Mountain/)

十年前，沈砚的父亲接了一趟镖。镖单上只写着一个名字，月泠。如今，月泠带着母亲留下的半枚燕印来到听潮客栈，另一半却在沈砚手里。

《雾隐山》是一款可以在电脑和手机浏览器里游玩的**单机动作角色扮演游戏**。你扮演沈砚，与月泠结伴上山。先解哪道山印，走山路还是坐船，都由你决定。

## 手机上，竖屏过桥，横屏破阵

左下角是摇杆，右侧拖动可转镜头，轻点小地图旁的按钮可切换全屏。途中旋转手机，操作区会随屏幕重新排列，无需重新开局。

<table>
<tr>
<td width="25%" align="center"><a href="media/mobile-portrait.jpg"><img src="media/mobile-portrait.jpg" width="100%" alt="手机竖屏，沈砚和月泠走上照影桥，摇杆与六枚技能键在下方"></a></td>
<td width="75%" align="center"><a href="media/mobile-landscape.jpg"><img src="media/mobile-landscape.jpg" width="100%" alt="手机横屏，栖云关八连击，双燕合印环绕伏魈"></a><br><br><strong>栖云关 · 八连击</strong><br>闪身避开红圈，攒满三格墨势，点「合印」让两只燕子合击。</td>
</tr>
</table>

两张截图出自同一次浏览器手机触控模拟。点击图片可看原图。 [手机扫码入口](media/play.png) · [查看横竖屏演示](https://chaojizhinengti.github.io/Wuyin-Mountain/trailer/?lang=zh#mobile)

## 从听潮客栈到照夜坛

| [![两人站在照影桥上看瀑布](media/crossing.jpg)](media/crossing.jpg) | [![沈砚与月泠的双人留影](media/companions.jpg)](media/companions.jpg) |
| --- | --- |
| **从客栈出发。** 过桥前找掌柜温伯喝茶，或者去渡口听船娘青芦说起两只纸燕。 | **护送月泠。** 留心敌人脚下收拢的红圈。遇到扑向月泠的伏魈，及时回护能保住她的护印。 |
| [![沈砚与月泠并骑上山](media/riders.jpg)](media/riders.jpg) | [![两道燕影在战场上合拢](media/resonance.jpg)](media/resonance.jpg) |
| **沿路寻印。** 在山行图选择栖云关、丹枫涧或旧钟台。骑马循径，或者登船去西山渡抄近路。 | **打断蓄力。** 连斩积攒墨势，挑墨打断扑击。等敌人聚到一处，再和月泠合印。 |
| [![渡口的翠鸟](media/kingfisher.jpg)](media/kingfisher.jpg) | [![秋日山林中的照夜坛](media/summit.jpg)](media/summit.jpg) |
| **驻足留影。** 靠近水边观察翠鸟。留影模式能记录七种生灵，也能拍摄双人合照。 | **登上照夜坛。** 三印齐备后再上山。交镖后可以继续寻找七件遗物，逐件旋转查看。 |

[下载 9 张原图，含两张 4K 截图](https://github.com/chaojizhinengti/Wuyin-Mountain/releases/download/v1.0.0/Wuyin-Mountain-Screenshots.zip) · [下载 1080p 中英双语短片](https://github.com/chaojizhinengti/Wuyin-Mountain/releases/download/v1.0.0/Wuyin-Mountain-Trailer.mp4)

## 开始游玩

- [自动选择语言](https://chaojizhinengti.github.io/Wuyin-Mountain/) · [简体中文](https://chaojizhinengti.github.io/Wuyin-Mountain/?lang=zh) · [English](https://chaojizhinengti.github.io/Wuyin-Mountain/?lang=en)。首次打开跟随浏览器首选语言。中文环境显示简体中文，其他语言显示英文。加载页与暂停菜单均可手动切换，选「自动」恢复跟随。场景中的匾额与印章保留中文题字。
- 电脑可解压离线包，直接用浏览器打开 `雾隐山.html`。手机建议使用系统浏览器打开试玩链接。全屏取决于浏览器支持。
- 进度保存在当前浏览器的本地存储。换设备、更换网址或改用离线文件时，存档可能分别保存。

| 操作 | 键鼠 |
| --- | --- |
| 移动、转动视角、缩放 | W A S D、拖动鼠标、滚轮 |
| 闪身、疾行、跳跃、坠击 | 点按 Shift、按住 Shift、空格、空中按 J |
| 连斩、挑墨、回护、合印 | J（按住）、K、E、Q |
| 锁定、镜头回正 | Tab、R |
| 交谈、拾取、上下船 | F |
| 唤马或下马、自动走或骑乘循径 | X、T |
| 山行图、留影、隐藏界面 | M、C、G |
| 天时、声音、暂停及返回 | V、H、Esc |

留影时按 1 或 2 选主角，按 3 换神态，按 4 拍双人，按 5 观察生灵，按 6 查看附近足迹。按 Enter 保存照片。

## 从源码运行

准备 Node.js，已用 24 版验证。构建只使用 Node.js 内置模块，Three.js 随仓库提供，无需安装依赖。

```sh
git clone https://github.com/chaojizhinengti/Wuyin-Mountain.git
cd Wuyin-Mountain
node build.cjs
node build.cjs --web
```

第一条构建命令输出 `dist/雾隐山.html`，可离线打开。第二条输出 `dist/site/`，将这个目录整体部署至静态服务器即可。首页和 `mountain/` 都能进入同一款游戏。

| 想修改的内容 | 源码入口 |
| --- | --- |
| 操作、战斗与故事 | [主循环](main/engine.js) · [战斗与任务](main/tale.js) · [过场](main/cinema.js) |
| 语言与界面 | [语言切换](main/language.js) · [界面译文](main/strings.en.json) · [对白译文](main/stories.en.json) · [触控与菜单](main/interface.js) |
| 角色与山林 | [角色动作](actors/couriers.js) · [角色数据](cast/finished/) · [地形](main/land.js) · [森林](forest/forest.js) |
| 光照、水面与音效 | [天空](sky/) · [水面](main/water.js) · [配乐](actors/audio.js) · [环境声](sound/ambience.js) |

场景由 Three.js 和 WebGL 2 绘制。支持 WebGPU 的设备可以用它计算云层、日照和水波。浏览器需支持 WebGL 2 并开启硬件加速。若启动困难，可试试[流畅模式](https://chaojizhinengti.github.io/Wuyin-Mountain/#light)。加载时会在本机准备模型、贴图和着色器，实际帧率随设备与画质变化。

`assets/packed/` 存放模块用到的模型、纹理等数据。构建时，`build.cjs` 将源码中的 `@asset(...)` 标记替换成相应文件内容。运行时所有游戏资源均来自游戏包。

## 项目署名和授权

根据项目方提供的说明，《雾隐山》通过 **GTP-6.3Astra** 大模型生成。

- 游戏代码采用 [MIT 许可](LICENSE)。分发副本时请保留版权和许可文本。
- 原创美术、模型、动画、音乐、音效、截图及短片采用 [CC BY 4.0](ASSETS.md)。允许署名商用与改编，使用时请附上许可链接并注明改动。
- Three.js 保留其[原始 MIT 许可](actors/three-license.txt)。
