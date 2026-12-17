# Serial Log Plotter · 串口日志绘图

[打开绘图工具 · Try it](https://fong315.github.io/serial-log-plotter/)

Paste serial monitor output, inspect one channel at a time and export the selected samples to CSV. Everything runs locally in the browser. No serial permissions or uploads.

## 试一下丢失采样的情况

复制下面四行到输入框，切换温度和湿度，观察曲线断点。

```text
temp=23.1 hum=56
temp=23.3 hum=57
read failed
temp=24.0 hum=58
```

选择 temp 导出时得到第 1、2、4 行。横轴为原始行号，不代表经过的时间。工具读取复制的日志，不会直接打开串口。

- 支持英文标识符、下划线开头的键名，搭配冒号或等号，也支持逗号、分号或空格分隔的纯数值列。数值不带单位。同一行同名有效读数取最后一个。
- 每次最多 50 万字符、64 个通道。建议使用稳定的列顺序，不要混合多种日志格式。

## Run & contribute · 本地运行和反馈

Open `index.html` directly in a modern browser. Run `node --test test.js` with Node.js 22. No package installation is needed.

反馈问题请附最短的脱敏输入、期望结果和实际结果。修复解析逻辑时请在 test.js 中附上回归样例。

[MIT License](LICENSE)
