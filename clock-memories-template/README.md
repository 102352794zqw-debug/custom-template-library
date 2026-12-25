# 把 2026 拨回去

跨年系列 · 720 × 1280 · 30 fps · 16.5 秒

把时钟往回拨，十二张照片从黑色背景里飞出来。最后一张留给 2027 年的愿望。

[成片预览](preview/sample.mp4) · [封面](preview/cover.jpg) · [字段定义](animation/template.json) · [示例订单](example.json)

![分镜](preview/timeline.png)

## 分镜与图层

| 时间（秒） | 照片层 | 固定层和文字层 |
|---|---|---|
| 0–2.45 | 12 张照片循环分布在四圈，01 推满屏幕 | 2026 的 0 是动态钟面，下方固定「little moments」 |
| 2.45–7.10 | 06 拉远，三圈 15 个相片平面旋转，04 推近 | 保持年份和标题居中 |
| 7.10–13.30 | 02、08、03、07、05、01、06、09、11、10 依次切换 | 13 秒开始淡出年份和标题 |
| 13.30–16.50 | 12 压暗定格 | 固定 2027，祝福语在 (40,590) 宽 640 高 146 的区域淡入，保留至末帧 |

全片由 render.py 逐帧绘制，无需预制底片。固定使用 Sound 生成的原创纯音乐，渲染前校验文件摘要。无换歌或语音入口。样例照片为 AI 生成。

## 订单与导出

只接受 photos 和 greeting 两个字段。按顺序上传恰好 12 张 JPG 或 PNG，自动居中裁切为 9∶16。最后一张建议中间留白。祝福语必填，1 至 2 行，每行最多 32 字。用户照片和订单保存在本地，路径相对订单文件。

在 macOS 上使用 Python 3.9+、系统字体 Bradley Hand 和苹方，以及支持 libx264 的 FFmpeg。复制 example.json 修改后运行，输出文件名不能已存在。

~~~sh
python3 -m pip install Pillow numpy opencv-python-headless
python3 render.py example.json output.mp4
~~~
