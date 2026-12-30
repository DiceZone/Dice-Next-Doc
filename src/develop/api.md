# API 参考

Dice!Next 后端提供 REST API，管理面板即基于此构建。本页按功能分组列出当前可用的接口；路由较多，只列路径与用途，具体请求 / 响应字段以实际版本为准（可在管理面板的网络请求中对照）。

## 基础信息

| 项目 | 说明 |
|------|------|
| 基础地址 | `http://localhost:18088`（端口见 `server.port`，可在网页设置中在线修改） |
| 数据格式 | JSON，UTF-8 |
| 认证 | 管理面板访问密钥（`server.api_key`）；另可启用 WebUI 登录密码（Cookie 会话，见「认证」一节） |

## 统一响应格式

除特别说明外，接口均返回统一信封：

```json
{ "code": 0, "message": "ok", "data": {} }
```

- `code`：`0` 成功，非 `0` 失败
- `message`：提示信息
- `data`：响应数据（失败时为 `null` 或缺省）

少数接口不走信封：`/api/test/message` 直接返回结果对象，`/api/logs/{id}/export`、`/api/assets/{name}`、图片类接口直接返回文件内容。

## 认证与运行控制

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/auth/status` | 是否启用登录密码 / 当前会话状态 |
| POST | `/api/auth/login` · `/api/auth/logout` | 登录 / 登出（Cookie 会话） |
| GET / PUT | `/api/system/webui-auth` | 登录密码设置 |
| GET / PUT | `/api/system/server-config` | 运行 IP / 端口（改后需重启生效） |
| POST | `/api/system/restart` | 重启后端 |
| GET / PUT | `/api/system/autostart` | 开机自启（Windows） |
| GET / PUT | `/api/system/update` | 读取 / 保存自动检查间隔、发现后动作与下载来源 |
| POST | `/api/system/update/check` | 立即在后台检查最新 GitHub Release |
| POST | `/api/system/update/download` | 下载并校验当前平台安装包 |
| POST | `/api/system/update/install` | 安装已暂存更新并重启（Windows 或新版 Linux/macOS 管理器模式） |

WebUI 会话 Cookie 按安装实例稳定命名，而不是按主机或端口共用：同一主机不同安装目录可同时登录，同一实例改端口或重启仍可恢复 30 天受信会话。`GET /api/auth/status` 会兼容并迁移旧版 `dice_session`；`POST /api/auth/logout` 只撤销当前实例的会话。

## 系统状态与设置

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/system/status` | 运行状态 |
| GET | `/api/system/settings` | 基础设置（host / port / 日志级别等） |
| GET | `/api/dashboard/stats` | 仪表盘统计 |
| GET | `/api/system/sysinfo` | 系统、核心内存快照与[性能统计](/manage/performance)曲线 |
| GET / PUT | `/api/system/global` | 分作用域设置（响应开关 / 外部请求 / BotMsg 等） |
| GET / PUT | `/api/system/events` | 事件策略（审批 / 退群 / 自动清理等） |
| GET / PUT | `/api/system/prefixes` | 指令前缀 |
| GET / PUT | `/api/system/random-source` | 全局掷骰随机源。PUT 请求为 `{ "source": "system" \| "openssl" \| "hardware" }`（CPU 不支持 RDSEED 时拒绝 `hardware`），默认 system，保存立即生效，修改需完整管理权限。响应 data 另含 `active`（最近一次掷骰实际来源，可为 `pseudo`）、`fallbacks`（回退次数）与 `hardware_available` |
| GET / PUT / POST | `/api/system/censor` | 读取/整体保存敏感词规则；POST 用同一服务端匹配器测试文本 |
| GET / PUT | `/api/system/log-mode` | 原始事件日志开关 |
| GET / PUT | `/api/system/respond-self` | 自控开关（响应骰娘账号自身消息） |
| GET / PUT | `/api/system/logsite` | 日志站上传地址（logsite_url） |
| GET / PUT | `/api/system/save-log-images` | 日志图片落地开关 |
| GET / PUT | `/api/system/nick-wrap` | 用户名包裹符号 |
| GET / PUT | `/api/system/reply-segment` | 分段发送 |
| GET / PUT | `/api/system/quote-reply` | 引用气泡回复 |
| GET / PUT | `/api/system/forward-long` | 长消息合并转发 |
| GET / PUT | `/api/system/auto-card` | 自动卡面（COC 自动算 HP/SAN/MP） |
| GET / PUT | `/api/system/sn-auto` | 全局默认自动同步群名片；GET / PUT `{ "enabled": boolean }`，默认 false，个人开关优先 |
| GET / PUT | `/api/system/image-host` · `/api/system/image-send` | 图床 / 发图方式 |
| GET / PUT | `/api/system/user-group` | 用户群强制 |
| GET / PUT | `/api/system/friend-clean` | 好友、群聊与本地记录清理；`days` / `groupDays` / `userRecordDays` / `groupRecordDays`（0–3650 天）、`groupLimit`（0–10000）、`maxGroupSize`（0–1000000）；全部参数校验通过后原子保存 |
| GET / PUT | `/api/system/chat-config` | 聊天持久化（保留期等） |
| GET | `/api/roadmap` | 开发计划数据（读 `docs/roadmap.md`） |
| POST | `/api/system/update/cancel` | 请求取消正在连接、下载、校验或准备的更新；异步停止，不取消正式安装 |

### 性能采样

`GET /api/system/sysinfo?performance=1&since=0` 返回最近一小时的 `history.resources`。后续请求将 `since` 设为最后一条的 `t`（Unix 秒），只追加较新的样本。删除早于 `history.first_ts` 的本地记录。若服务器时间调早后返回了更早的样本，应替换本地历史。原有 `history.samples` 仍为时间、CPU 百分比、内存百分比三元组。

快照提供 `mem_total_mb` 和 `swap_total_mb`。快照与详细样本均包含 `cpu_load`（百分比）、`mem_used_mb`、`swap_used_mb`、`proc_rss_mb`、`proc_swap_mb` 和 `proc_compressed_mb`。容量单位为 MiB，新增字段不可用时为 `null`。旧字段 `proc_mem_mb` 在 macOS 上为内存足迹。App 本机数据不经过此接口。

快照另含 `proc_virtual_mb`，表示核心进程已预留或映射的虚拟地址空间大小，单位为 MiB。不可用时为 `null`，此字段不写入历史样本。

快照与详细样本还包含数据库所在分区的 `disk_total_mb` 和 `disk_used_mb`（MiB）、系统磁盘读写速率 `disk_read_bps` 与 `disk_write_bps`、网络接收与发送速率 `net_rx_bps` 与 `net_tx_bps`（均为字节/秒），以及 1、5、15 分钟平均负载 `load_1`、`load_5`、`load_15`。速率缺少有效的前一次采样时为 `null`。

### BotMsg 附加说明

通过 `/api/system/global` 的 `values.bot_msg` 编辑 `.bot` 固定信息之后的文本；`values.bot_header` 保留旧版页眉，但同样显示在固定信息之后。两项仅接受字符串，各不超过 65536 个 UTF-8 字节；空字符串表示不显示。

GET 使用 `scope=global|adapter|account`、`target` 与 `platform` 查询，PUT 使用同名作用域字段及 `values`。非全局作用域可通过 `clear: ["bot_msg", "bot_header"]` 恢复继承。响应顶层 `default_locale` 是后端持久化的全局默认回复语言，只供读取；此接口不提供固定版本、编译信息和兼容引擎的编辑字段。

### 更新接口

更新操作异步执行；POST 接口只负责排队并立即返回一次状态，前端应继续轮询 `GET /api/system/update`。主要字段：

- `current` / `latest`：当前版本与 Release 清单；`latest.asset` 是当前 OS / 架构精确匹配的安装包。`current.prerelease` 表示本次构建是否为 Beta；`GET /api/system/status` 同样返回 `prerelease`，不能仅凭语义版本判断渠道。
- `phase`：`idle`、`checking`、`available`、`connecting`、`downloading`、`verifying`、`preparing`、`cancelling`、`cancelled`、`staged`、`scheduled`（等待定时安装）、`downloaded`、`installing`、`error` 或 `up_to_date`。
- `source`、`downloadedBytes`、`totalBytes`、`checkedAt`、`error`：本次来源、进度、时间与错误。
- `downloadSupported` / `installSupported` / `pending`：能否由程序下载、能否一键安装，以及是否已有通过校验的暂存包。
- `cancelSupported` / `canCancel`：服务端是否支持取消、当前是否可接受取消请求。请求成功后通常先进入 `cancelling`，轮询到 `cancelled` 才表示后台传输已停止；不提供强制中断安装。
- `runtime.container`、`runtime.containerType`、`runtime.containerDetection`：容器识别结果、运行时类型与命中信号；`selfUpdateBlockedReason=container` 表示容器内只允许检查，不允许下载或安装。
- `settings`：`autoCheck`、`intervalHours`（1–168）、`autoAction`（`notify` / `download` / `install`）、`source`（`auto` / `direct` / `mirror` / `custom`）与 `customMirror`。
- `settings.scheduledInstall`：可选布尔值，默认 `false`，只在 `autoAction=install` 时安排安装；`settings.installTime` 默认 `04:00`，严格使用 `HH:MM`（`00:00`–`23:59`）。开启定时安装需要完整包管理器支持：Windows 为 `dice-next.exe`，新版 Linux/macOS 为 `start.sh` / `dice-next`；容器及直接核心模式不能开启。
- `scheduledInstallSupported`、`scheduledInstallAt`、`pendingTag`、`timezoneMinutes`：功能能力、有效计划的 UTC epoch 秒（无计划为 `0`）、暂存包版本与服务器实际时区偏移。前端应按能力字段开放设置，并用偏移显示时间，不使用客户端时区。

定时安装安排在下载完成后的下一次指定时间，计划随暂存包持久化；定时只限制程序主动发起的重启。`autoAction=install` 且包已就绪时，管理器会在**任何下一次启动**时应用更新（包括手动重启、退出后启动、系统重启和守护进程拉起）。`POST /api/system/restart` 也会协调安装并重启；仅下载 / 通知模式保留暂存包，不安装。

Linux/macOS 安装能力要求包含 POSIX 管理器的新包，beta.928 不具备此功能。后端还会核对管理器父进程、可执行文件及目录写权限；前端必须按实际 `installSupported` / `scheduledInstallSupported` 判断，不仅凭操作系统名开放。直接核心模式的普通重启使用原 PID、工作目录和参数重新执行，不等于安装支持。

修改时间或时区会重新安排；关闭定时只取消主动重启计划，切换为 `download` / `notify` 才同时撤销启动时自动安装授权。手动 `POST /api/system/update/install` 可立即安装。`autoCheck=false` 不取消已有计划。后台每分钟检查主动重启计划；重复检查同一已暂存 Release 不会重新下载或重置计划。取消或中断准备的包既不自动排期，也不获得启动时安装授权。授权由核心在完成下载 / 校验 / 准备后生成，不采信安装包中携带的授权文件。

自定义镜像必须是 HTTPS 地址前缀。服务端只接受 `DiceZone/Dice-Next`、安全版本字段、已知平台架构、受限文件名、准确大小和 64 位十六进制 SHA-256 的 schema 1 清单。SHA-256 只校验下载内容与清单一致；它不构成独立代码签名。

下载源连续 60 秒无新增文件数据，或单源尝试达到 20 分钟，会协作取消实际传输并等待退出，然后才按配置换源。HTTP 请求超时不等于后台更新任务取消，客户端须重新查询状态，防止重复排队及旧状态覆盖新任务。

容器限制由服务端执行，不依赖前端按钮。`POST /download`、`POST /install` 以及 `PUT` 中的自动下载 / 自动安装策略都会被拒绝；已有旧配置在容器运行期间按 `notify` 生效。版本清单仍写入容器临时目录并正常检查。

## 通知与审计

| 方法 | 路径 | 说明 |
|------|------|------|
| GET / PUT | `/api/system/notice` | 通知设置（事件逐项勾选、通知窗口、SMTP / Webhook） |
| POST | `/api/system/notice/test` | 发送测试通知 |
| GET | `/api/system/audit` | 审计日志（`data/audit/*.jsonl`） |

## 适配器

| 方法 | 路径 | 说明 |
|------|------|------|
| GET / POST | `/api/adapters` | 列表 / 新建 |
| PUT / DELETE / PATCH | `/api/adapters/{id}` | 更新 / 删除 / 局部修改 |
| POST | `/api/adapters/{id}/test` | 测试连接 |
| POST | `/api/adapters/{id}/reconnect` | 手动重连（重置退避） |
| GET / POST | `/api/adapters/{id}/qq-official-actions` | QQ 官方能力列表 / 调用受限动作；见 [QQ 官方 API v2 能力](./qq-official-api.md) |

新建示例：

```json
POST /api/adapters
{
  "name": "MyQQBot",
  "type": "onebot_v11",
  "connection_mode": "forward_ws",
  "endpoint": "ws://127.0.0.1:3001/",
  "access_token": "",
  "enabled": true
}
```

## 骰子规则与掷骰

| 方法 | 路径 | 说明 |
|------|------|------|
| GET / PUT | `/api/dice/rules` | 旧版占位规则开关，仅为兼容保留；掷骰引擎不读取这些值，WebUI 已不再提供入口 |
| POST | `/api/dice/roll` | 服务端掷骰（调试用） |

## 指令、文案与 i18n

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/commands` | 指令目录（分类 / 示例 / 回复键） |
| GET | `/api/i18n/locales` | 可用语言列表（含自定义语言包） |
| GET | `/api/i18n/all` | 全部文案键（含覆盖值与原版键） |
| PUT | `/api/templates` | 设置某文案覆盖 |
| POST | `/api/templates/preview` | 只读文本/卡片序列化预览，不发送消息 |
| POST | `/api/templates/markdown-source` | 把纯文本文案转为显示效果相同的 Markdown 原稿（`{value}` 或 `{variants}`），只返回结果不保存 |
| POST | `/api/templates/convert-markdown` | 把全局或某人格（`personaId`）的纯文本覆盖批量转为 Markdown，可限定 `locale`；`dryRun: true` 只返回 `total` 与需要转义的 `escaped` 数量 |
| DELETE | `/api/templates/{locale}/{key}` | 重置某文案 |
| GET | `/api/templates/export` · POST `/api/templates/import` | 导出 / 导入文案覆盖 |

指令目录的回复条目与全部文案条目提供 `presets: {traditional, standard, visual}`，每项包含原始 `value` 与 `format`；`presetStyle` 是全局显示方案，`default` / `defaultFormat` 与该方案一致。预设不会包含已有覆盖值。保存后的自定义文本仍按原有全局 / 人格继承规则生效，加载预设不会改变显示方案设置。

模板内可以保存 `[[action:标题|指令]]`、`[[bar:名称|当前值|上限]]`。指令和人格模板还支持 `[[math:TeX|普通文本替代文字]]`，公式变量使用 `{{变量名}}`，替代文字使用普通 `{变量名}`。QQ 群聊 / C2C Markdown 使用公式，其他平台、传统方案及强制纯文本使用替代文字。

预览请求：`{ text, format: "plain"|"markdown", platform: "qq_group"|"qq_private"|"qq_channel"|"kook"|"discord"|"plain", style: "traditional"|"standard"|"visual", forcePlain: false }`。文本最大 64 KiB。返回 `data.preview` 的 `text`、`plain`、`markdown`、`actions` 和 `payload`；纯文本适配器的 payload 为 null，不伪造 CQ/媒体最终分段。旧版 `markdown` / `onebot` 字段仍保留。

模板包含 `{FormFeed}` 显式分页时，额外返回 `data.preview.messages` 数组，每项具有上述五个字段，表示一个独立消息的预览；先分页，再分别转换 Markdown / 纯文本和生成 payload。汇总层 payload 为 null，不能把汇总文本当作单个发送请求。连续分页产生的空消息不进入数组；只有分页符时数组为空。没有显式分页时沿用原来的单消息结构。

QQ/KOOK/Discord 的文本与卡片结构共用实际发送序列化器，但这不是客户端截图，不执行网络消息发送、媒体上传、身份映射或平台权限判断。真实账号发送与平台拒绝回退须另行验收。

原生概率文案（build 926 起）：模板和人格条目的 PUT 可用 variants 数组替代单条 value，同时提供 locale、key、format。数组元素为 {text, weight}；权重为 0～999999 的整数，至少一条正权重，1～256 条，正文总量最多 64 KiB。导出以 variants 保留全部候选；旧 value 字段仍提供一条可用文本。普通字符串及旧版 sample 保留。

预览亦支持 variants，并接受 args 对象（如 {nick: "测试玩家", res: "1D100=42"}）。先抽取候选与嵌套 sample，再替换 args，变量值中的 sample 不会被执行。返回 data.templateVersion 为 1 表示支持原生概率文案；各预览字段共享一次抽取。

## 自定义回复与因果规则

| 方法 | 路径 | 说明 |
|------|------|------|
| GET / POST | `/api/replies` | 关键词回复列表 / 新建 |
| PUT / DELETE / PATCH | `/api/replies/{id}` | 更新 / 删除 / 启停 |
| GET / POST | `/api/causal/rules` | 因果规则（条件 + 动作 + 计数器）列表 / 新建 |
| PUT / DELETE | `/api/causal/rules/{id}` · POST `/api/causal/rules/{id}/toggle` | 更新 / 删除 / 启停 |
| POST | `/api/causal/rules/test` | 因果规则试跑 |
| GET | `/api/counters` · PUT / DELETE `/api/counters/{key}` | 计数器查改删 |
| POST | `/api/causal/cooldowns/clear` | 清空因果冷却 |

`GET /api/replies` 不带筛选时保留返回全部规则的旧接口契约。WebUI 的编辑集合使用 `?scope=global`、`?scope=adapter&target=onebot_v11` 或 `?scope=account&target=<适配器ID>`；全局不能带 target，局部范围必须有 target。筛选返回该范围自己的规则，而非合并继承视图。

`sealTemplate` 为 `true` 时，回复内容按海豹模板求值，缺省为 `false`。

新增 / 修改规则使用 `channelScope`（`global` / `adapter` / `account`）及 `channelTarget`；旧规则缺省为全局。运行时按消息平台及适配器 ID 过滤，非法范围不能放宽为全局。相同优先级下账号规则优先于平台与全局。戳一戳配置和关键词规则的继承 / 候选语义不同，见[高级回复](/manage/replies#全局、平台与账号范围)。

## 骰娘人格

全局随机人格池（build 926 起）：GET /api/personas/pool 查询；PUT 同一路径，正文为 {pool: [{id, weight}]}。id 为 0 代表基础回复，其他 ID 必须存在且不能重复；最多 256 项。非空池须至少一项正权重，权重范围同文案；空池 [] 恢复全局单人格。/api/personas/active 的 pool 返回全局池，查询不会随机抽取。群、私聊及账号固定选择继续优先；全局激活单人格会清空池，群激活不会。

| 方法 | 路径 | 说明 |
|------|------|------|
| GET / POST | `/api/personas` | 人格列表 / 新建 |
| GET / PUT / DELETE | `/api/personas/{id}` | 详情 / 更新 / 删除 |
| POST | `/api/personas/{id}/copy` · `/api/personas/{id}/activate` | 复制 / 激活 |
| GET / PUT / DELETE | `/api/personas/{id}/entries` | 人格回复文案条目 |
| GET | `/api/personas/{id}/export` · POST `/api/personas/import` | 导出 / 导入 |
| GET | `/api/personas/active` | 当前激活人格 |

## 牌堆

| 方法 | 路径 | 说明 |
|------|------|------|
| GET / POST | `/api/decks` | 牌堆列表 / 操作 |
| PUT / DELETE | `/api/decks/{id}` | 更新 / 删除记录 |
| GET / PUT | `/api/decks/file` | 读取 / 写入牌堆文件 |
| DELETE | `/api/decks/file/{name}` | 删除牌堆文件 |
| POST | `/api/decks/upload` | 上传牌堆（.json） |
| POST | `/api/decks/reload` | 重载牌堆目录 |
| POST | `/api/decks/copy` | 把内置公开非空单牌堆复制为新的用户文件 |

读取 `/api/decks/file?name=<文件名>&source=builtin` 或 `source=user` 明确来源；同名用户文件不应使内置条目读取错位。内置文件只读，服务端同样拒绝覆盖和删除。复制请求为 `{"filename":"内置合集.json","entry":"条目名","targetFilename":"我的牌堆.json"}`；目标不能已存在，也不能与源合集同名。只复制该条目的原始数组，不自动复制全部引用依赖或合集元数据。

## 规则与规则包

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/rules` | 规则列表、以插件提供的规则、可切换的规则与默认规则 |
| PUT | `/api/rules/default` | 设置默认规则（`key` 为空表示 COC7） |
| GET | `/api/rules/file?file=&folder=` | 读取规则文件；`folder` 为所在的规则包 |
| POST | `/api/rules/inspect` | 检查待导入的内容（`text` 或 base64 的 `data`），不保存 |
| POST | `/api/rules/upload` | 保存规则文件（`overwrite: false` 时不覆盖同名文件） |
| PUT | `/api/rules/save` | 保存已有的规则文件 |
| POST | `/api/rules/delete` · `/api/rules/toggle` | 删除 / 启停规则文件 |
| GET | `/api/rules/share?file=&folder=` | 取得分享码 |
| GET | `/api/rules/starters?lang=` | 新建规则时的起始内容 |
| POST | `/api/rules/test` | 用未保存的规则执行一条指令，返回回复、错误与修改的属性 |
| GET | `/api/rulepacks` | 规则包列表 |
| POST | `/api/rulepacks/upload` | 安装规则包 ZIP（`overwrite: true` 时替换同一标识的规则包） |
| POST | `/api/rulepacks/toggle` · `/api/rulepacks/delete` | 启停 / 删除规则包 |
| GET | `/api/rulepacks/export?folder=` | 导出规则包 ZIP |

## 帮助文档

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/help` | 统一帮助查询，支持搜索、来源类型、具体来源与分页 |
| GET | `/api/help/groups` | 同条件下各具体来源的条目数 |
| GET | `/api/help/files` | 自定义 Markdown 文件列表（`data/help/*.md`） |
| GET / POST | `/api/help/file` | 读取 / 保存自定义 Markdown 文件 |
| DELETE | `/api/help/file/{name}` | 删除自定义 Markdown 文件 |

`/api/help` 参数：`lang`、`q`、`kind`、`source`、`page`、`size`（最多 200）、`management=1`。`kind` 可选 `custom`、`builtin`、`plugin`（JS / Lua）、`rule`、`helpdoc`、`other`，留空不限。搜索和来源筛选先于分页；`/api/help/groups` 接受 `lang`、`q`、`kind`、`management`。

条目带 `source`、`kind`、`editable`、`customized`、`format`；管理模式返回未渲染的原始内容，并保留空条目与带 `shadowed` 的同名条目。内置和历史自定义词条还带 `i18nKey`、`locale`、`contentLocale`，编辑 / 删除使用该实际语言的 `/api/templates`，不要按浏览器语言覆盖另一份翻译。来源分别为 `builtin`、`custom`、`plugin:<名>`、`lua:<名>`、`rule:<包>`、`file:<名>`、`helpdoc:<包>`。

规则包附带文档的 `source` 为兼容保留 `helpdoc:<规则包>/<文档包>`，但 `kind` 为 `rule`；客户端应优先使用响应中的 `kind`，不要仅按来源字符串猜测。

## 群组

| 方法 | 路径 | 说明 |
|------|------|------|
| GET / POST | `/api/groups` | 群列表 / 操作 |
| PUT / DELETE | `/api/groups/{platform}/{group}` | 更新 / 移除群记录 |
| POST | `/api/groups/{platform}/{group}/action` | 群操作（退群 / 发消息 / 上传日志等） |
| GET | `/api/groups/{platform}/{group}/members` | 成员列表 |
| POST | `/api/groups/{platform}/{group}/member-action` | 成员操作（禁言 / 踢 / 改名片等） |
| GET / POST | `/api/groups/{platform}/{group}/messages` | 模拟聊天窗口（读记录 / 发消息） |
| GET | `/api/chat/recent` | 按最近消息时间倒序返回群聊与私聊。`limit` 默认 100（1–500）；`adapterAccount` 为适配器账号 ID，在该账号所在平台过滤其他已标明来源的账号记录，不排除其他平台或无账号标记的旧记录。`data` 是会话数组；`preview` 为最近消息摘要，`times` 为最近至多 100 条未撤回入站消息的 Unix 秒时间戳，可与客户端已读时间比较，不是服务端未读数。 |
| POST | `/api/groups/{platform}/{group}/poke` | 戳一戳 |
| POST | `/api/groups/{platform}/{group}/fetch-history` | 从协议端拉取历史消息 |
| GET | `/api/groups/{platform}/{group}/files` | 群文件列表 |
| GET | `/api/groups/{platform}/{group}/file-url` · `/file-download` | 群文件直链 / 代理下载 |
| POST | `/api/groups/{platform}/{group}/file-upload` | 上传群文件 |
| GET | `/api/groups/plugins` · POST `/api/groups/plugins/toggle` | 插件分群启停 |

## 玩家与好友

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/players` | 玩家档案列表 |
| PUT / DELETE | `/api/players/{platform}/{user}` | 更新 / 删除档案 |
| GET | `/api/players/{platform}/{user}/detail` | 玩家详情（人物卡 / 设置 / 插件变量全量） |
| POST | `…/card-attr` · `…/card-del` | 人物卡属性改 / 删 |
| POST | `…/setting` | 玩家设置项 |
| POST | `…/luavar` · `…/luacard` | Lua 插件变量 / 卡片数据改删 |
| POST | `…/delete-friend` | 删除好友 |
| GET | `/api/friends` | 好友列表（各适配器汇总） |

## 黑白名单与骰主

| 方法 | 路径 | 说明 |
|------|------|------|
| GET / POST | `/api/banlist` | 黑白名单列表 / 添加 |
| DELETE | `/api/banlist/{rowId}` | 移除 |
| GET / PUT | `/api/banlist/whitelist-only` | 白名单模式开关 |
| GET / POST | `/api/masters` · DELETE `/api/masters/{platform}/{id}` | 骰主管理 |

## 定时任务与广播

| 方法 | 路径 | 说明 |
|------|------|------|
| GET / POST | `/api/schedules` | 定时任务列表 / 新建（含 condition / action；`silence` / `unsilence` 作用于整个账号，不需要目标） |
| PUT / DELETE | `/api/schedules/{id}` | 更新 / 删除 |
| GET / POST / DELETE | `/api/broadcast` | 触发式广播 |

## 跑团日志

| 方法 | 路径 | 说明 |
|------|------|------|
| GET / POST | `/api/logs` | 记录列表 / 操作 |
| DELETE | `/api/logs/{id}` | 删除记录（同步清理缓存图片） |
| GET | `/api/logs/{id}/export?format=txt\|csv\|html` | 导出（txt 与日志站上传内容一致；html 自包含带图） |
| GET | `/api/logs/{id}/items` · `/api/game-sessions/{code}/items` | 逐条消息，供日志预览使用；`?after=编号` 只取之后的新消息，`total` 为消息总数 |
| GET | `/api/logs/image-keys` | 显示新版 QQ 图床图片所需的临时密钥 |
| POST | `/api/logs/{id}/upload` | 上传日志站（SealDice V1 协议） |
| GET | `/api/logs/images/{file}` · `/api/chat/images/{file}` | 日志 / 聊天缓存图片 |

## 扩展：Lua 模组

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/mod/lua` | 模组列表（含指令触发词） |
| POST | `/api/mod/lua/upload` | 上传（zip 目录型 mod 或单文件 `.lua`） |
| POST | `/api/mod/lua/toggle` · `/api/mod/lua/delete` · `/api/mod/lua/reload` | 启停 / 删除 / 重载 |
| POST | `/api/mods/upload` | Lua mod 上传（另一入口，行为同上） |

## 扩展：JS 插件

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/plugins/js` | 插件列表（元数据 / 启用状态 / 同名去重信息） |
| POST | `/api/plugins/js/upload` · `/toggle` · `/delete` · `/reload` | 上传 / 启停 / 删除 / 重载 |
| POST | `/api/plugins/js/config` | 插件配置项表单读写 |
| POST | `/api/plugins/js/check-update` · `/update` | 按 `@updateUrl` 检测 / 执行更新 |
| GET | `/api/plugins/js/storage` · POST `/storage/clear` | 插件持久化存储查看 / 清空 |

## AI

| 方法 | 路径 | 说明 |
|------|------|------|
| GET / PUT | `/api/system/ai` | AI 全套设置（提供商 `providers` / 模型 `models` / 用途分配 `usages` / 润色 / 翻译 / 对话 / 记忆 / 工具 / NPC / 视觉 / 语音 `speech`） |
| GET / POST / DELETE | `/api/system/ai/memory` | AI 记忆（摘要 / 长期事实）查看与管理 |
| POST | `/api/system/ai/test` | 模型连通性测试：`{model, provider?}` 可测未保存的设置；嵌入模型返回向量维度 |
| GET / PUT | `/api/knowledge/settings` | 知识库设置（只读写 `dice/ai.knowledge`） |
| GET | `/api/knowledge/status` | 各来源条目数、是否已分配嵌入模型 |
| POST | `/api/knowledge/search` | 检索测试：`{query, settings?}`，返回命中、相关度、FAQ 直答与将注入的文字 |
| GET / POST / DELETE | `/api/knowledge/entries` | 自定义条目列表 / 新增或更新 `{entry}` / 删除 `?id=` |
| POST | `/api/knowledge/import` | 批量导入 `{entries: [...]}` |

## 资源与数据迁移

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/assets/upload` · GET `/api/assets/{name}` | 图片资源 |
| POST | `/api/legacy/archive` | 上传旧版 Dice! 或海豹 ZIP 分片，返回一次性上传标识。 |
| POST | `/api/legacy/import` | 从核心路径或已上传的 ZIP 迁移旧版 Dice! 或海豹数据。详见[数据迁移](/guide/migration) |

## 测试接口

```
POST /api/test/message
{ "text": ".r 3d6", "platform": "onebot_v11", "messageType": "group",
  "nickname": "希亚", "userId": "123", "groupId": "456", "locale": "zh-Hans" }
```

该接口是「测试台」页的后端，**直接返回** `{ "reply": "...", "matched": true, "segments": [...] }`（不走统一信封），走与真实消息一致的完整管线（内置指令 → JS 插件 → Lua 模组 → 因果规则 → 自定义回复 → AI），可不连接平台直接测试。可选字段：`rawContent`（带 CQ 码测识图）、`selfId` / `atList`（多骰娘定向）、`role` / `card`（群名片注入）。

::: tip
以上为接口概览；字段细节以实际版本为准。所有 `/api/*` 请求都需要携带访问密钥（或已登录的 Cookie 会话）。
:::

## 公开更新记录 {#release-feed}

文档站提供 `GET https://docs.dice.zone/releases.json`，无需登录，允许跨域读取。返回 `schema: 1`、`repository: "DiceZone/Dice-Next"` 和 `releases` 数组；每项包含 `tag_name`、`html_url`、`published_at`、`body`。最多保留最近五个安装包与更新元数据均已上传的正式发布记录（含 Beta），不收录草稿。

该文件由 GitHub Release 发布说明自动生成，不需要另外编写。DN 的关于页优先读取此接口，失败时尝试 GitHub；两者均不可用时显示上次成功读取的记录，并标注可能过期。该接口仅展示更新内容，不能用于决定安装包下载地址或校验值。
