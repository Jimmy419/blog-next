# 翻译助手

[返回项目首页](../README.md) · [登录跳转规则](./auth.md#注册与登录)

登录后进入 `/personal/translator`。当前方向是**中文译英文**，不是多轮对话。浏览器负责语音识别和朗读；应用把中文文本发给百炼，不把录音文件发给翻译接口，也不把翻译历史写入 MySQL。

## 从输入到朗读

```mermaid
flowchart TD
    Text["手动输入中文"] -->|点击翻译成英文| Submit["去除首尾空白，检查非空"]
    Mic["语音录入"] --> Recognize{"安全上下文、浏览器支持且已授权？"}
    Recognize -->|否| Text
    Recognize -->|是| Voice["实时显示识别中的文字"]
    Voice -->|录音结束且有最终文本| Submit
    Submit -->|有效文本| API["POST /api/translate"]
    API --> Model["百炼 Chat Completions"]
    Model --> Result["清理引号和前缀，显示英文译文"]
    Result --> Auto{"支持语音合成、开启自动朗读且未静音？"}
    Auto -->|是| Speak["用 en-US 朗读"]
    Auto -->|否| Show["保留文字结果"]
```

## 代码与配置

| 位置 | 职责 |
| --- | --- |
| [翻译页](../src/app/personal/translator/page.tsx) | 挂载翻译面板，页面受 `/personal` 登录规则保护。 |
| [TranslatorPanel](../src/components/translator/TranslatorPanel.tsx) | 管理输入、录音、请求和播放。`SpeechRecognition` 或 `webkitSpeechRecognition` 使用 `zh-CN`，结束时只自动提交最终识别文本。 |
| [翻译接口](../src/app/api/translate/route.ts) | 接收 `{"text":"你好"}`，调用百炼兼容接口，成功返回形如 `{"translatedText":"Hello."}` 的 JSON。异常时返回 `error` 字段。 |

在根目录 `.env` 配置 `BAILIAN_API_KEY`。可用 `BAILIAN_TRANSLATION_MODEL` 覆盖默认模型 `qwen-plus`。密钥只放在服务端，翻译不需要 `BAILIAN_APP_ID`，也不依赖[旧问答服务](./other-features.md#ai-对话)。

## 快速验证与排查

1. **先测文本**：输入「最近的地铁站怎么走？」并翻译。空文本在面板被拦截，接口收到空文本会返回 `400`。缺少密钥会返回 `500`；百炼请求失败时查看服务端的 `Translate API error`。
2. **再测录音**：允许麦克风权限，说完后确认自动翻译。手机直接访问电脑的局域网 HTTP 地址通常不是安全上下文，改用 HTTPS。浏览器不支持语音识别时仍可手动输入。
3. **最后测播放**：支持语音合成时默认自动朗读。「临时静音」会停止当前播放并暂停之后的自动播放，不影响手动「播放英文」。「清空」会停止识别和朗读并重置文本。
