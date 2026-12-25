# 咩？我才是新年礼物！ · Surprise! It’s Ewe!

跨年系列 · 2027 · 720 × 1280 · 24 fps · 14 秒

小羊打开礼盒，被一串金气球带上天。等它落回盒子，收礼人才发现，最可爱的礼物正抬头看着自己。

[成片预览](preview/sample.mp4) · [字段定义](animation/template.json) · [示例订单](example.json)

![吊牌定格](preview/cover.jpg)

## 分镜与图层

| 时间（秒） | 固定画面 | 定制层 |
|---|---|---|
| 0–2 | 雪夜、礼盒开盖 | 无 |
| 2–7 | 气球升起，小羊腾空 | 无 |
| 7–10 | 小羊落回礼盒，盒盖变成帽子 | 可选录音开始 |
| 10–10.54 | Happy New Year 2027 和吊牌入场 | 录音继续 |
| 10.54–14 | 吊牌摆动后停稳 | 收件人、祝福、落款依次淡入 |

video/base.mp4 内嵌固定原声。未填语音时直接复制原音轨。选填录音时取前 7 秒，从第 7 秒叠加并限幅，输出单条 AAC 音轨。无换曲入口。

animation/track.json 从第 253 帧起逐帧记录吊牌孔中心、倾斜斜率和纵向缩放。文字中心位于孔下 48、105、164 像素，单行自动缩小。顶部年份及标题固定。

## 编辑与出片

下载整个目录后用浏览器打开 editor.html。填写英文，按 Play card 预览，按 Save order 保存订单。录音需自行和订单放在同一目录，文件名保持不变。录音预览取决于浏览器解码支持。

| 字段 | 填写方式 |
|---|---|
| ship_to | 最多 20 字符，自动加 To |
| greeting | 最多 45 字符，建议一句短祝福 |
| sign | 最多 24 字符，含 Love, 等称呼 |
| voice | 可选，M4A、MP3、WAV 文件路径或 null |

安装 Python 3、Pillow 和带 libx264 的 FFmpeg。macOS 使用系统字体 Snell Roundhand 和 Baskerville，其他环境需安装 DejaVu Serif Italic，字形可能与样片不同。在模板目录运行以下命令，将 example.json 换成保存的订单路径即可。输出请使用新文件名。

~~~sh
python3 -m pip install Pillow
python3 render.py example.json local.mp4
~~~

实际订单、录音及个性化成片请留在本地。
