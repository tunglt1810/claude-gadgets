# claude-gadgets

[English](../../README.md) · Tiếng Việt

> Bản dịch của [`README.md`](../../README.md). Khi hai bản khác nhau, bản tiếng Anh là bản chuẩn.

Các mod (plugin nạp lại nóng được) cho Claude Code. Mỗi mod là một plugin độc lập trong `mods/<name>/`.

## Các mod

| Mod | Chức năng |
| --- | --- |
| `flight-deck` | Một dải phía trên ô nhập. Dải hiển thị token vào, token ra, tỉ lệ cache hit, số lần gọi tool, số subagent và số tác vụ nền đã khởi chạy, thời gian model làm việc, chi phí của session, số dòng mà các tool sửa file đã thay đổi và đồng hồ đếm ngược của prompt cache. Các tổng số gồm cả mọi subagent. Khi transcript của một subagent đang ở trên màn hình, dải hiển thị số liệu của subagent đó và của các agent bên dưới nó. Dữ liệu được giữ lại khi resume. |
| `verdict-gate` | Dành cho auto mode. Khi safety classifier không đưa ra verdict cho một tool call, một hộp thoại hỏi bạn. Bạn chọn chạy call đó một lần, chạy mọi call cùng loại trong session, hoặc từ chối. Một call mà classifier đánh giá là không an toàn vẫn bị từ chối. |
| `glyph-tide` | Dành cho Claude Desktop và app mobile. Các gợn sóng như vòng sóng trên mặt nước bắt đầu tại các điểm ngẫu nhiên phía sau cuộc trò chuyện. Sóng làm hiện các ký tự code mà nó đi qua. |

## Bộ công cụ

Bun, TypeScript 7 và Biome. Mọi dependency được ghim vào một phiên bản chính xác (`bunfig.toml` đặt `exact = true`).

```sh
bun install --frozen-lockfile
bun run check      # biome + tsc + claude plugin validate + claude plugin test
```

`tsc` cần typings của engine tại `mods/<name>/.claude-plugin/types/claude-code/index.d.ts`. Claude Code ghi file này khi nó nạp một mod. Để kiểm tra kiểu trước lần nạp đầu tiên, hãy sao chép file mà skill `plugin-authoring` chỉ ra (file này nằm trong gitignore).

## Cài đặt

Gõ một dòng cho mỗi mod tại ô prompt của Claude Code trong terminal:

```text
/plugin install flight-deck --marketplace tunglt1810/claude-gadgets
/plugin install verdict-gate --marketplace tunglt1810/claude-gadgets
/plugin install glyph-tide --marketplace tunglt1810/claude-gadgets
```

1. Trả lời `y` cho câu hỏi `Add marketplace?`. Dòng đầu tiên hỏi câu này, các dòng sau thì không.
2. Chọn một scope rồi nhấn Enter. Scope user cài mod cho mọi project.
3. Chạy `/reload-plugins`. Nếu một mod không hiện ra, hãy khởi động lại Claude Code.

Claude Desktop không có lệnh `/plugin install` trong tab Code. Hãy cài mod từ terminal ở scope user, rồi khởi động lại Claude Desktop: mod cũng được nạp ở đó.

Để lấy phiên bản mới, hãy chạy `claude plugin marketplace update claude-gadgets`, rồi `claude plugin update flight-deck@claude-gadgets` trong terminal.

Một mod là code chạy trong Claude Code trên máy của bạn, với quyền truy cập mà Claude Code có. Hãy đọc mã nguồn trước khi bạn cài nó.

Các mod được kiểm thử trên Claude Code 2.1.299.

## Nạp một mod từ bản clone

Hãy dùng một nguồn cho một mod: plugin đã cài hoặc một thư mục, không dùng cả hai cùng lúc.

- CLI: `claude --plugin-dir mods/flight-deck` (nạp lại nóng mỗi khi lưu file).
- Claude Desktop (tab Code): đặt `CLAUDE_CODE_PLUGIN_DIRS` bằng đường dẫn tuyệt đối của mod trong khối `env` của `~/.claude/settings.json`.

Tuỳ chọn `cacheTtl` của `flight-deck` nhận `1h` (mặc định) hoặc `5m`. Hãy đặt `5m` khi session của bạn dùng prompt cache 5 phút.

## Pane agents

`flight-deck` có một pane hiển thị các subagent của session.

- Bấm `▸ Flight Deck` trên dải, hoặc chạy `/agent-log`, để mở pane. Làm lại thao tác đó để đóng pane.
- Dải hiển thị số subagent mà session đã khởi chạy, ở dạng `◆ agents N`.
- Pane liệt kê các subagent theo dạng cây. Agent con nằm dưới agent cha.
- Bấm vào một agent để xem transcript của nó. Bấm vào một lần gọi tool để xem input và kết quả của nó.
- Mỗi hàng agent có một hàng chi tiết và một nút mở rộng. Hàng chi tiết mở sẵn, và nút này ẩn hoặc hiện nó. Hàng chi tiết hiển thị model, effort và độ dài context của agent (`ctx 182.4k/1M 18%`). Màu là xanh lá dưới 50%, vàng từ 50% và đỏ từ 80%.
- Màn hình transcript hiển thị cùng độ dài context đó bên dưới tiêu đề.
- Một hàng agent đang mở có hai nút điều khiển. `» message` mở một ô nhập: gõ tin nhắn rồi bấm Enter để gửi cho agent. Một agent đã hoàn thành sẽ chạy lại. `■ stop` dừng một agent đang chạy ở lần bấm thứ hai.
- Màn hình transcript có hai nút đó trên thanh công cụ, và trên thanh luôn nằm trong tầm nhìn khi cuộn. `» message` mở ô nhập tin nhắn ở hàng cuối của header, và ô đó luôn nằm trong tầm nhìn bên dưới thanh kia khi transcript đang cuộn.
- Pane vẫn hiển thị một agent sau khi agent đó hoàn thành, sau khi một tin nhắn mới khởi chạy lại nó, và sau `--resume`.

Giới hạn:

- Một agent đã khởi chạy trước khi mod được nạp thì không có trong danh sách.
- Ở auto mode, engine không gửi tin nhắn từ pane. Khi đó pane hiện nút `allow messages in auto mode`. Bấm một lần: mod lưu câu trả lời và gửi các tin nhắn của pane. Tin nhắn do model gửi vẫn qua kiểm tra của engine. Câu trả lời áp dụng cho mọi session. Để rút lại, xoá `allowSend` trong file store của mod (`plugins/store/flight-deck_*.json` trong thư mục cấu hình của Claude Code).
- `» message` chỉ đưa con trỏ vào ô nhập khi prompt của session đang trống. Khi prompt có chữ, hãy bấm vào ô nhập.
- Mỗi câu trả lời của một agent, và mỗi lần stop, làm vòng lặp chính chạy một turn: engine gửi cho nó một thông báo.
- Engine không cho một mod đọc các agent của một lần chạy workflow. Một teammate chạy trong pane terminal riêng cũng vậy. Pane hiển thị thông báo từ chối của engine.

## Màn hình context

Pane hiển thị những gì đang chiếm context window của vòng lặp chính.

- Bên dưới dashboard, một khối hiển thị độ dài context (`ctx 226.9k/400k 57%`), một thanh và ba tổng số.
- Window là compaction window: con số bạn đặt bằng `/autocompact`, hoặc window của model. Nhờ vậy các con số khớp với context window của Claude Desktop.
- Thanh hiển thị messages, system tools, MCP tools và skills, mỗi phần một màu. Phần nội dung còn lại có màu xám. Sau đó là phần mà auto-compaction giữ lại và phần còn trống.
- Hàng đầu cũng hiển thị mức tăng của mỗi turn, số token còn lại trước auto-compaction (`140.1k to compact`) và số turn trước lúc đó.
- Overhead là nội dung mà mỗi request mang theo trước cuộc hội thoại: system prompt, các tool, các file memory và các skill.
- Bấm `context` để xem từng hàng của window cùng tỉ lệ của nó (`window(%)`). Bấm vào một hàng có dấu `▸` để xem các MCP server, các file memory hoặc các skill của nó.
- `carry($)` là ước lượng chi phí của một hàng overhead trong session này: số token của nó, nhân với số step của vòng lặp chính và với giá cache read.
- `dead weight` liệt kê các MCP server có tool đã nạp mà session chưa gọi.
- Màn hình mở ra với một lần đếm đầy đủ. Lần đếm này gửi một request token-count cho mỗi tool và mỗi file memory. Bấm `recount` để đếm lại.

Giới hạn:

- Các con số là của vòng lặp chính. Engine không cho breakdown context của một subagent.
- Một tool nạp theo yêu cầu thì không nằm trong window. Hàng của nó (`deferred`) không có tỉ lệ.
- Độ dài context của một subagent dùng auto-compact window của subagent đó. Mod đọc window này từ `CLAUDE_CODE_AUTO_COMPACT_WINDOW`, từ `autoCompactWindow` trong các file settings, từ file agent của subagent, và từ loại agent mà một plugin đăng ký trong lúc mod đang chạy. Mod không thấy window do server đặt hay file agent của plugin. Khi đó mod dùng window của model. Mod đọc một file agent một lần trong mỗi phiên. Thay đổi trong file hiện ra ở phiên sau.
- Từ Claude Code 2.1.312, `autoCompactWindow` của một file agent hạ window của `CLAUDE_CODE_AUTO_COMPACT_WINDOW`. Trước 2.1.312, biến môi trường thắng.

## Màn hình cache

Một cache break là một step của vòng lặp chính đọc từ prompt cache ít hơn nhiều so với lượng mà step trước đó đã ghi hoặc đã đọc. Khi đó API ghi lại prompt, với giá cache write.

- Band hiển thị `✗` và nguyên nhân sau một break.
- Bấm `cache` trên màn hình agents để xem từng break của session.
- Các nguyên nhân: `compact` (một lần compaction), `history` (các message bị gỡ bỏ), `model` (một model khác), `ttl` (cache hết hạn), `tools` (danh sách tool thay đổi), `prompt` (system prompt thay đổi), `context` (một file chỉ dẫn hoặc ngày tháng thay đổi), `unknown`.
- `rewritten` là số token mà API ghi lại. `lost($)` là một ước lượng: chi phí của chúng khi là cache write, trừ đi chi phí của chúng khi là cache read.
- Mod chỉ tìm các break của vòng lặp chính. Một subagent có cache riêng.

## Màn hình tools

- Hàng `tools` trên màn hình agents hiển thị số lần gọi tool và số tool.
- Bấm `tools` để xem từng tool cùng số lần gọi và tỉ lệ của nó trên tổng số lần gọi (`calls(%)`). Tool có nhiều lần gọi nhất đứng đầu.
- Các tool của một MCP server gộp thành một hàng (`mcp__figma`).
- Hàng có dấu `▸` mở ra một cây cho biết các lần gọi của nó đã làm gì: các tool của một MCP server, các loại agent của `Agent`, các skill của `Skill`, các operation của `LSP`, và các lệnh của `Bash`.
- Cây của `Bash` hiển thị các pattern của lệnh: tên lệnh, kèm subcommand với các tool như `git` hoặc `bun` (`git status`, `bun run`, `rg`). Một call đếm từng lệnh của một chuỗi lệnh hoặc một pipe. Mod không đếm `cd`, phép gán biến, wrapper như `sudo` hoặc `rtk`, và phần thân của heredoc. Mod chỉ giữ pattern, không giữ lệnh. Sau 100 pattern, một pattern mới được đếm vào `(other)`.
- Các số đếm gồm cả các lần gọi của mỗi subagent.
- Pane hiển thị số đếm mới sau step tiếp theo của model.
- Mod đếm số lần gọi, không đếm chi phí. Engine cho chi phí của mỗi request và mỗi model, không cho chi phí của mỗi tool call.
- Một session từ phiên bản cũ của mod đã đếm các lần gọi, nhưng không đếm theo từng tool. Màn hình hiển thị số lần gọi mà nó không liệt kê được.

## Màn hình tasks

Model tạo danh sách task bằng `TaskCreate` và `TaskUpdate`. Claude Code hiển thị danh sách hiện tại phía trên prompt (`ctrl+t` để ẩn hoặc hiện), và xóa danh sách khi mọi task đã xong. Màn hình tasks giữ lại từng danh sách của session.

- Hàng `tasks` trên màn hình agents hiển thị số task đã xong và tổng số task của danh sách hiện tại.
- Bấm `tasks` để xem từng danh sách, danh sách mới nhất ở trên. Tiêu đề của một danh sách là dòng đầu của prompt mà bạn gõ trước nó, cắt còn 80 ký tự.
- Mỗi task hiển thị subject, description, giờ bắt đầu và thời gian chạy. Thời gian của task đang chạy tăng mỗi giây.
- Danh sách hiện tại được mở sẵn. Danh sách đã dừng là một hàng gồm số task, khoảng giờ và tiêu đề. Bấm vào hàng để mở hoặc đóng.
- `/clear` bắt đầu một session mới, không có danh sách nào. Session được resume vẫn giữ các danh sách của nó.
- Mod không biết giờ của task mà model tạo trước khi mod được nạp. Màn hình hiển thị `—` cho task đó.

## Màn hình background

- Hàng `background` trên màn hình agents hiển thị số lệnh shell đang chạy nền và số lệnh đã kết thúc. Hàng này hiện sau lệnh chạy nền đầu tiên.
- Bấm `background` để xem mỗi lệnh trên một hàng: trạng thái, lệnh, thời gian chạy, và dòng output mới nhất. Các lệnh đang chạy đứng đầu. Dòng mới nhất thay đổi mỗi giây khi lệnh còn chạy.
- Bấm một lệnh để xem màn hình của nó, với 40 dòng output cuối. `← background` quay lại danh sách.
- Một lệnh mà engine chuyển sang chạy nền (do timeout, hoặc do có message đến khi lệnh đang chạy) cũng hiện ra.
- Màn hình chỉ hiện lệnh `Bash`. Task `Monitor` không hiện ra.
- Mod đọc phần cuối của file output bằng `tail`. Escape code không hiện ra. Một dòng bị carriage return ghi đè hiện trạng thái cuối của nó.

## Câu hỏi khi không có verdict

`verdict-gate` dành cho auto mode. Nạp mod bằng `claude --plugin-dir mods/verdict-gate`.

Khi safety classifier không đưa ra verdict cho một tool call, engine từ chối call đó. Mod hiện một câu hỏi có chip `No verdict` và toàn bộ input của call ở dạng JSON. Trên desktop, input nằm trong một pane cuộn được, và câu hỏi bên cạnh thì ngắn. Pane đóng khi bạn trả lời, hoặc khi bạn bấm `Close` hay Escape. Một ký tự không phải ASCII in được hiện thành mã của nó (`\u{202e}`).

| Câu trả lời | Kết quả |
| --- | --- |
| `Run once` | Call chạy ngay trong lượt đó. |
| `Do not ask again: <rule>` | Call chạy. Trong session này, một call sau có cùng rule và không có verdict sẽ chạy mà không hỏi, và một toast nêu tên rule. |
| `Do not run` | Call vẫn bị từ chối, và model nhận chỉ dẫn không gọi lại call đó. |

Một rule là tên một tool (`Read`), hoặc một lệnh Bash kèm subcommand (`Bash(git push:*)`). Lệnh ghép, lệnh không có subcommand và lệnh đứng sau một wrapper như `sudo` hay `bash` không có rule. Rule nằm trong bộ nhớ cho tới khi session hoặc mod nạp lại.

Từ Claude Code 2.1.327, engine có thể hiện dialog cấp quyền của chính nó, với lý do `Auto mode did not review this <tool> call`. Mod yêu cầu dialog này khi cùng một call không có verdict lần thứ hai. Ở lần đầu, engine từ chối call. Nếu lời từ chối bảo Claude gọi lại, mod không hỏi. Với mọi lời từ chối khác, mod hiện câu hỏi ở trên.

Trong Code Mode, mod cũng xử lý script `REPL`. Script không có lựa chọn `Do not ask again`, vì một rule cho `REPL` sẽ duyệt mọi script sau đó.

Mod không hỏi với ba trường hợp: call mà classifier đánh giá là không an toàn, call mà bạn đã từ chối, và tool đã chạy rồi lỗi. Input quá dài để hiện thì có một toast và không có câu hỏi. Giới hạn là 20.000 ký tự trong pane. Trong câu hỏi trên terminal, giới hạn là 2.000 ký tự, vì hộp thoại này không cuộn được.

## Nền ký tự code

`glyph-tide` vẽ trên Claude Desktop và trên app mobile. Terminal không hiện nền. Nạp mod bằng `claude --plugin-dir mods/glyph-tide`.

Nền là một lưới chữ cái và chữ số ngẫu nhiên, dùng font monospace. Lưới này không hiện ra. Các gợn sóng bắt đầu tại các điểm ngẫu nhiên rồi lan ra như vòng sóng trên mặt nước. Mỗi gợn có vài vòng mép mờ, vòng ngoài sáng nhất. Gợn lan nhanh lúc đầu, rồi chậm lại và tan đi. Một ký tự chỉ hiện khi có sóng đi qua. Mỗi lần nảy, sóng bắt đầu ở một chỗ mới. Mỗi session có một lưới mới và các làn sóng mới. Nền không có màu nền riêng: màu của cửa sổ hiện qua. Các ký tự có một màu xám xanh, đọc được ở chế độ sáng và ở chế độ tối. Các panel của desktop phía trên nền dùng lớp kính mỏng hơn mặc định, nên sóng hiện qua được. Sóng chỉ chạy khi Claude đang làm việc. Khi session rảnh hoặc chờ bạn, cả lưới hiện mờ và đứng yên, nên nền gần như không tốn điện.

| Tuỳ chọn | Mặc định | Kết quả |
| --- | --- | --- |
| `Waves` | bật | Tắt: cả lưới hiện mờ và đứng yên. Khi hệ thống giảm chuyển động, lưới cũng đứng yên. |
| `Waves per minute` | 20 | Số lần sóng nảy mỗi phút, từ 4 đến 60. Ở mọi giá trị, sóng lan với cùng một tốc độ. |
| `Hide after the first prompt` | tắt | Bật: nền biến mất khi session nhận prompt đầu tiên. Một session resume đã có message thì bắt đầu không có nền. |

Cú click không tạo ra sóng: Claude Desktop không gửi cú click nào tới nền.

## Thêm một mod

Chạy skill `/new-mod <name>`, hoặc sao chép `mods/flight-deck` rồi lược bớt. Engine bắt buộc ba quy tắc:

- Hợp đồng `types` phải độc lập, không có import.
- Hàm trợ giúp nhận `$` phải là khai báo `function` ở cấp module.
- Các file của plugin chỉ liên kết với nhau bằng `import` tĩnh.

## Cấu trúc thư mục

```
mods/<name>/{.claude-plugin/plugin.json, hooks/, src/, types/index.d.ts, tsconfig.json}
docs/specs/   đặc tả thiết kế
docs/plans/   kế hoạch triển khai
docs/i18n/    các bản dịch của README
```

## Xem trước

### Claude Code CLI

- Màn hình chính
![Xem trước flight deck trên Claude Code CLI](../../previews/preview-cli.png)

- Bảng agent
![Bảng agent trên CLI](../../previews/preview-cli-agent-dashboard.png)

- Transcript của agent
![Transcript của agent trên CLI](../../previews/preview-cli-agent-transcript.png)

- Verdict gate
![Câu hỏi đang mở của Verdict Gate trên CLI](../../previews/preview-cli-verdict-gate.png)

### Claude Desktop

- Dải phía trên ô nhập
![Xem trước flight deck trên Claude Desktop](../../previews/preview-desktop.png)

- Bảng agent
![Bảng agent trên Claude Desktop](../../previews/preview-desktop-agent-dashboard.png)

- Transcript của agent
![Transcript của agent trên Claude Desktop](../../previews/preview-desktop-agent-transcript.png)

- Backdrop glyph tide
![Backdrop glyph tide trên Claude Desktop](../../previews/preview-desktop-glyph-tide.gif)

## Giấy phép

[MIT](../../LICENSE)
