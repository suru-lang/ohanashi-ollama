English | [日本語](README_jp.md)

# ohanashi-ollama (おはなし, "chat")

A web app for chatting in the browser with LLMs from [Ollama](https://ollama.com/) running on your own computer. The server is written in [Suru (「する」)](https://github.com/suru-lang/suru), a programming language in Japanese, and builds into a single executable. The interface is in Japanese.

- Pick a model on screen (from the list of models installed in Ollama). New conversations get a recommended model suited to the mode
- Each conversation can switch between the "💬 会話" (chat) and "🛠 コーディング" (coding) modes. Coding mode reads coding rules and the repository's rules (`OHANASHI.md` and so on) and uses the "💻 砂場" (sandbox)
- "🧠 モデル帳" (model notebook): on startup it records each model's size and capabilities, and if web search is available, has a model research features and scores (code, chat, Japanese, reasoning) and stores them in SQLite. If the researching model is small, a larger model researches again. View and edit by hand under ⚙
- Conversations are stored in an SQLite file, so you can close and pick up where you left off. Open earlier conversations from the list on the left
- Within a conversation you can create "threads" per topic ("＋ スレッド" in the header). Only that thread's messages are sent to the model, so it stays fast as it grows long. Settings such as repositories, instructions and model belong to the conversation and apply to every thread. Decisions from an earlier thread can be carried to the next by writing them in the conversation's "📒 メモ" (memo) (also via "メモに足す", "add to memo", on an answer)
- "会話を探す" (search conversations) on the left searches threads by title and message contents. Opening one marks where it was found
- "⬇ 書き出す" (export) under ⚙ saves the conversation (or a thread) as a Markdown or JSON file
- Answers appear bit by bit as they arrive. "止める" (stop) stops midway (the answer so far is kept)
- Markdown in answers (code, lists, tables and so on) is rendered, and code can be copied with "写す" (copy)
- Each conversation has its own instructions (system prompt) and temperature
- Keep "📜 決まり" (rules) you want the model to follow, such as "rules for writing code", under names, and attach them to conversations under ⚙ (any number). Rules are read for every answer, so editing one affects every conversation it is attached to. You can also choose rules attached to new conversations from the start. For answers using the sandbox or GitHub, the `OHANASHI.md` (or else `AGENTS.md` or `CLAUDE.md`) of repositories in the work folder is read as rules too
- "🗂 記憶" (memory): things the model should read in every conversation, such as your preferences and environment. Models that can use tools remember on their own as you talk (`remember`) and forget on request (`forget`). Under ⚙ you can view, add, edit, delete, or turn it off
- The in-progress thoughts of thinking models (qwen3, deepseek-r1 and so on) and the traces of sandbox and GitHub tool use are shown folded under "途中経過" (progress) (click to open)
- With "💻 砂場" on, the model writes and runs code in a Docker or Podman container and checks the results before answering (needs Docker or Podman and a model that can use tools). Per conversation, the container can also be allowed to reach the internet for pip and apt
- "作り直す" (regenerate) the last answer, or "もう一度" (retry) after a failure
- Shows answer speed (tokens per second)
- With "🌐 ウェブ" on, it searches the web before answering, with sources at the end of the answer (needs a self-hosted SearXNG or an Ollama API key)
- When web search is available, models that can use tools search the web on their own while they plan or answer, and read pages (`web_search` and `web_fetch`). The pages they used are added to the sources
- With "🐙 GitHub" on, the model reads the GitHub repositories added to the conversation (settings, file lists, files, issues and PRs) before answering. Repositories are added per conversation in the ⚙ settings, as "読むだけ" (read only) or "読み書き" (read-write). For read-write repositories, on request it can also create, edit, comment on and close issues, and clone in the "💻 砂場", push changes and create PRs
- Attach images, PDFs and text files to a question by dropping them on the page, pasting into the input, or choosing with 📎. Images are read by vision models (qwen2.5vl, gemma3 and so on); PDFs and text files have their text extracted for any model to read
- If an answer finishes while you are looking at another tab or app, "✅" ("⚠️" on failure) is put at the head of the tab title. Checking "🔔 見ていない間に答えが終わったら通知する" ("notify when an answer finishes while I'm not looking") under ⚙ also shows a browser notification (clicking it returns to that conversation)
- Works at smartphone width too, and follows the dark color setting
- Log in with a name and password. Accounts are per person: conversations, threads, rules and the sandbox's work folders are visible only to their owner. The first account is the administrator and creates accounts for others

## Running

Requirements:

- [Ollama](https://ollama.com/download) and at least one model (`ollama pull llama3.2` and so on)
- Suru 0.13.0 or later (`kumu` and clang). See the [Suru README](https://github.com/suru-lang/suru#installing) for installation
- libsqlite3 and OpenSSL (`kumu` shows how to install them if missing)
  - macOS: `brew install sqlite openssl@3` and `export PKG_CONFIG_PATH="$(brew --prefix sqlite)/lib/pkgconfig:$(brew --prefix openssl@3)/lib/pkgconfig"`
  - Debian, Ubuntu: `sudo apt install libsqlite3-dev libssl-dev`

```sh
git clone https://github.com/suru-lang/ohanashi-ollama
cd ohanashi-ollama
kumu 実行
```

Once started, open http://localhost:8080/ in a browser. The page files are read from `画面/` in the current folder, so start it in this folder.

### Installing on Windows

On Windows, one installer sets everything up, so you don't need Suru or a terminal. Get `ohanashi-setup-<version>.exe` from the [latest release](https://github.com/suru-lang/ohanashi-ollama/releases/latest) (builds newer than the release are in the `ohanashi-setup` artifact of the [Windows workflow](https://github.com/suru-lang/ohanashi-ollama/actions/workflows/Windows.yml)).

1. Run `ohanashi-setup.exe`. It installs for the current user into `%LOCALAPPDATA%\Programs\ohanashi` (no admin needed) and adds "おはなし" to the Start menu (and the desktop if you choose).
2. If Ollama isn't installed, it downloads the official installer and installs it.
3. With "砂場と検索を使う" ("use the sandbox and search") checked (the default) and no Podman or Docker, it installs Podman. If WSL is missing, Windows asks for admin once and needs a restart; after the restart, ohanashi starts by itself and continues.
4. "おはなし" starts the app and opens the browser with the first-account key. The setup checklist then helps with the rest (a model, the sandbox image, SearXNG).

Conversations and work folders are kept in `%LOCALAPPDATA%\ohanashi`, so reinstalling or updating doesn't touch them. Uninstalling asks whether to delete them. The installer isn't signed yet, so SmartScreen may warn; choose "More info" → "Run anyway".

When a new version is released, ⚙ shows "新しい版 X があります" ("version X is available"; checked at start and once a day). When the admin presses "⬇ 版 X にして再起動", the app downloads the new installer, installs it silently and restarts. The page reloads by itself.

### Arguments

```sh
kumu 実行 -- --port 9000 --db ~/おはなし.db
./出力/ohanashi-ollama --ollama http://192.168.1.10:11434
```

| Argument | Meaning | Default |
|---|---|---|
| `--ollama URL` | Where Ollama is | The environment variable `OLLAMA_HOST`, or else `http://localhost:11434` |
| `--ollama-context TOKENS` | The context length Ollama uses when the conversation doesn't set one (match it when you changed it on the Ollama side) | The environment variable `OLLAMA_CONTEXT_LENGTH`, or else 4096 |
| `--listen ADDRESS` | The address to serve the page on (`0.0.0.0` lets other machines open it) | `127.0.0.1` (only from the same machine) |
| `--port PORT` | The port to serve the page on | 8080 |
| `--db FILE` | The SQLite file storing conversations | `ohanashi.db` |
| `--screen FOLDER` | The folder of page files | `画面` |
| `--searxng URL` | SearXNG used for web search | The environment variable `SEARXNG_URL`, or else not used |
| `--sandbox-image IMAGE` | The sandbox container's image | `ohanashi-sandbox` (if built locally; otherwise `ghcr.io/suru-lang/ohanashi-sandbox:latest`) |
| `--sandbox-network NETWORK` | The `--network` of the sandbox container | `none` (no outside access) |
| `--container-engine docker\|podman` | The command that runs the sandbox containers (a path also works) | `docker` if it answers, otherwise `podman` |
| `--work FOLDER` | The parent of work folders shared with the sandbox | `作業` |
| `--web-search URL` | The web search API | `https://ollama.com/api/web_search` |
| `--control FOLDER` | The folder for talking with 起動.sh (起動.sh adds it) | None (can't restart from the page) |
| `--revision VERSION` | The version shown on the page (起動.sh adds the commit) | None |
| `--github-token TOKEN` | A GitHub token (personal access token) | The environment variable `GITHUB_TOKEN`, or else no token (public repositories only, up to 60 times an hour) |
| `--github-api URL` | The base of the GitHub API (`https://HOST/api/v3` for GitHub Enterprise) | `https://api.github.com` |
| `--github-git URL` | The prefix of URLs for clone and push (uses `URL/owner/NAME.git`) | Decided from the API base (`https://github.com` and so on) |
| `--git-author "NAME <EMAIL>"` | The name used for commits in sandbox clones | The token owner's name and `NAME@users.noreply.github.com` |
| `--research-model MODEL` | The model that researches the model notebook | The model that researched before → the model of a recent conversation → the largest model that can use tools |
| `--research-max-size GB` | The upper limit on the size of the researching model (GB; doesn't apply to a named model) | None |
| `--no-research` | Don't research the model notebook (only record size and capabilities) | Research (when web search is available) |
| `--no-web-tools` | Don't give models the tools to search the web (`web_search` and `web_fetch`) | Give them (when web search is available and the model can use tools) |
| `--open` | Open the page in the default browser after starting (with the setup key when there is no account yet) | Don't open |
| `--no-searxng` | Don't start the SearXNG container even when no web search is set up | Start it (when Docker or Podman is available) |
| `--update-from-releases` | Show new GitHub Releases in ⚙ and allow installing them from the page (the Windows installer's shortcut adds it) | Don't check |
| `--releases-url URL` | Where to check for new versions (JSON shaped like GitHub's `releases/latest`; for tests and forks) | None (suru-lang/ohanashi-ollama with `--update-from-releases`) |

### Running with 起動.sh (restart from the page, update on new commits)

```sh
./起動.sh                          # run kumu 作る, then start
./起動.sh --watch 60 -- --port 9000 # check for new commits every 60 seconds; arguments after -- go to the app
```

When run with `起動.sh`, the page's ⚙ shows the version and "🔄 最新にして再起動" ("update and restart"). Pressing it runs `git pull --ff-only` → `kumu 作る` → restarting the app, and reloads the page.

With `--watch SECONDS`, it runs `git fetch` every that many seconds and updates the same way if the tracked branch (`main` and so on) has new commits. When you merge a PR, the local app becomes new shortly after (simple CD).

If rebuilding fails (`git pull` can't run, `kumu 作る` doesn't pass), the previous app keeps running and the reason is shown in the page's ⚙ and the terminal. A failed commit isn't retried until the next new commit arrives. Changes to `起動.sh` itself take effect when `起動.sh` is restarted. Ctrl-C stops it together with the app.

**Note:** only the administrator (the first account) can ask for a restart (it only updates the local branch and rebuilds; it can't run other code).

### Opening over https from other machines (Tailscale Serve)

To open it from other machines such as phones, put [Tailscale](https://tailscale.com/)'s [Serve](https://tailscale.com/kb/1312/serve) in front, and open it at `https://MACHINE.TAILNET.ts.net/`. Over https, features available only in secure contexts, such as browser notifications, work too. Only machines connected to Tailscale can open it, and Tailscale provides the certificate.

1. In the admin console's [DNS](https://login.tailscale.com/admin/dns), enable **MagicDNS** and **HTTPS Certificates**
2. Start ohanashi-ollama as usual (`--listen` can stay at the default 127.0.0.1)
3. On the same machine, type `tailscale serve --bg 8080` (or your number if you changed `--port`). Open the `https://…ts.net/` it shows on a phone or other device connected to Tailscale

To stop, use `tailscale serve --https=443 off`. `tailscale serve status` shows the current setup.

**Note:** creating an HTTPS certificate puts the machine name and tailnet name in the public certificate logs (Certificate Transparency). The contents of conversations aren't visible from outside.

### Logging in and accounts

To use the page, you log in with a name and password.

1. On the first start, the terminal shows `ログイン: まだアカウントがありません。… はじめの鍵: 1a2b3c4d5e6f` ("no accounts yet … setup key"). Open the page and enter this setup key with a name and password (8 characters or more) to create the first account
2. The first account is the administrator. Conversations and rules made with earlier versions belong to this person
3. The administrator creates accounts for other people from "アカウント" ("account") at the bottom left (a name and a temporary password). Each person can change their password under "アカウント"
4. Conversations, threads, rules, attachments and the sandbox's work folders are per person and invisible to others. The model notebook is shared
5. The GitHub token (`GITHUB_TOKEN`), "🔄 最新にして再起動" (update and restart), and editing and re-researching the model notebook are for the administrator only

A login lasts 30 days. Changing your password ends logins on other machines. If someone forgets their password, the administrator can change it under "アカウント".

### Opening the browser and the setup checklist

With `--open`, the app opens the page in the default browser when it starts (`start` on Windows, `open` on macOS, `xdg-open` elsewhere). The Windows installer's shortcut will use it.

1. If there is no account yet, it opens `http://localhost:port/#setup=setup key`. The login page puts the key into the form, hides the key field and removes it from the address bar, so you only choose a name and password. The part after `#` is not sent to the server, so the key does not appear in requests or logs
2. Anyone who opens the page without that URL still needs the key from the terminal. The page never shows the key (with Tailscale Serve, other machines also reach the app from 127.0.0.1)
3. Above the conversation, "はじめる準備" ("getting ready") lists Ollama, models, the sandbox and web search, with a ✓ for what is ready and how to set up what is missing. "あとで" ("later") hides it until the set of missing things changes
4. If Ollama doesn't answer at start and its address is this machine (`localhost` or `127.0.0.1`), the app runs `ollama serve` in the background (on macOS it opens the Ollama app) and waits up to 10 seconds
5. If there are no models, "はじめる準備" recommends one that fits the GPU memory (NVIDIA through `nvidia-smi`; on Apple silicon two thirds of the shared memory): `qwen3:30b` from 24GB, `qwen3:14b` from 12GB, `qwen3:8b` from 7GB, otherwise `qwen3:4b`. The administrator gets a "⬇ … を取ってくる" ("get …") button that pulls it with progress. The list is in `準備.suru`

### Modes and the model notebook

Pressing "💬 会話" in the header switches to "🛠 コーディング" (pressing again switches back). New conversations start in the mode chosen last.

- **Coding**: rules whose occasion is "🛠 コーディングモードのとき" ("in coding mode") are attached (the built-in "コードを書くときの決まり", rules for writing code, is one), and "💻 砂場" is turned on. Even without using the sandbox or GitHub, `OHANASHI.md` and the like of repositories in the work folder are read
- **Chat**: rules whose occasion is "💬 会話モードのとき" ("in chat mode") are attached

"🧠 モデル帳" under ⚙ shows each Ollama model's size, parameter count, quantization, context length and capabilities (🔧 tools, 👁 images), plus the researched features and scores (0 to 5).

1. On startup, a separate thread records Ollama's models in the notebook (only models whose `digest` changed are asked again)
2. If web search (`--searxng` or `OLLAMA_API_KEY`) is available, models not yet researched are researched by the researching model. It searches the web for the model's name, reads the results, and answers in JSON form (features, scores, notes)
3. If the researcher is small (under 7B) or couldn't research half or more, it researches once more with a tool-capable model at least twice as large
4. The model for a new conversation is chosen by the mode's score (for coding, among tool-capable models), then Japanese, then smallness. If you pick another model in the header, that one is used

Researched contents can be edited by hand with "直す" (edit). Hand-edited models are not overwritten by re-research ("手直しをやめる", "stop hand-editing", reverts). "調べ直す" (re-research) and "みな調べ直す" (re-research all) have it research again.

```sh
./出力/ohanashi-ollama --searxng http://localhost:8888 --research-model qwen3:30b --research-max-size 24
```

### Attaching rules

Under ⚙, "📜 決まり" lets you create rules describing what you want the model to follow, and attach them to conversations. They are like Claude Code's `CLAUDE.md`.

1. Open ⚙, press "決まりを作る・直す" (create/edit rules), write a name and contents (Markdown is fine), and save. One sample, "コードを書くときの決まり" (rules for writing code), is there from the start
2. In the list of rules, check the ones to attach to this conversation. The checks are remembered per conversation. Rules whose "付ける場面" (occasion) is "いつも" (always) are checked in new conversations from the start, and rules set to "🛠 コーディングモードのとき" are checked when switching to coding mode (and unchecked when switching back to chat mode)
3. When you send, the attached rules are passed to the model before the conversation's instructions, each with a heading (`# 決まり: NAME`)

Editing a rule makes every conversation it is attached to use the new contents from the next answer. "📜2" next to the ⚙ button is the number of attached rules. Rules use the model's context for every answer, so when the attached rules are long in total (over 6,000 characters), ⚙ shows a notice.

Repository rules can be written in a file. When you send with "💻 砂場" or "🐙 GitHub" on, it looks in `作業/CONVERSATION_NUMBER/` and the git repositories (with `.git`) one folder below it for `OHANASHI.md` → `AGENTS.md` → `CLAUDE.md` in that order, and passes the first one found as "the rules of repository NAME". Repositories that have `AGENTS.md` or `CLAUDE.md` for other tools work as they are. Write things meant only for ohanashi's model in `OHANASHI.md`. For example:

```markdown
- 試験は `kumu 試験` で動かし、通ってから push する
- コメントと commit の文は日本語で書く
- 新しい機能の説明は README の「決めたこと」に、その機能の節を作って書く
```

(Run tests with `kumu 試験` and push after they pass; write comments and commit messages in Japanese; describe new features in a section of their own under 「決めたこと」 in the README.) When a clone happens during an answer, via `github_clone` or `git clone` in `run`, it searches again after the tool use and passes any rules it finds to the model. When rules are read, "リポジトリの決まりを読みました: r/OHANASHI.md" ("read the repository's rules: …") is shown above the answer (only for a thread's first answer and when found during an answer).

### Dates in your question

When a question has a relative date word, ohanashi computes the exact date in your local time zone and passes it to the model with the question, so the model doesn't have to guess what day it is. Small models often get this wrong.

| Words | Example of the note (on Saturday 2026-12-05) |
|---|---|
| 今日・明日・昨日・明後日・一昨日・しあさって (and きょう・あした・あさって…) | `明日 = 2026-12-06(日)` |
| 今週・来週・先週・再来週・今週末 | `来週 = 2026-12-07(月)〜2026-12-13(日)` |
| 今月・来月・先月, 今年・来年・去年 | `来月 = 2027年1月(2027-01-01(金)〜2027-01-31(日))` |
| 来週の金曜・先週月曜 / 金曜 | `来週の金曜 = 2026-12-11(金)` / `金曜 = 次は 2026-12-11(金)、この前は 2026-12-04(金)` |
| 3日後・2週間前・三か月後・1年前 | `3日後 = 2026-12-08(火)` |
| 何日・何曜・何時・日付 | only `今 = 2026-12-05(土) 15:02 (UTC+09:00)` |

The notes are shown above the answer as "🗓 補足: 明日 = 2026-12-06(日)". The time zone is the browser's; without it (API clients), the computer running ohanashi is used. Questions without such words get no notes.

### Thinking over the question first

In a conversation with "💭 Think over the question first" checked in ⚙, the conversation's model first re-reads your latest message before answering (rumination). The model returns the following as JSON.

| Field | Content |
|---|---|
| Intent (`intent`) | An instruction (`instruction`), a question (`question`) or small talk (`chat`) |
| Missing information (`missing`) | What is missing to answer. Things known from earlier messages or the notes are left out |
| Confidence (`confidence`) | How clear it is what you want: `high`, `medium` or `low` |
| Rewrite (`rewrite`) | A self-contained question, with "it" or "the one before" replaced by concrete words and the dates from the notes filled in |
| Plan (`plan`) | Search the web (`search`), think (`analyze`), use tools (`tools`), answer (`answer`) |

If the confidence is `low`, ohanashi asks you back instead of answering, like "💭 どのファイルを直しますか?" (Which file should I fix?). Otherwise, the result is passed to the model just before the question, and then it answers. If the plan has `search` and the model cannot use the web tools, ohanashi searches the web with the rewritten question even without 🌐 (the 🌐 search also uses the rewritten question). The answer shows a line like "💭 質問・確信 高 — 東京の 2026-12-08 の天気 [調べる→答える]" above it. It asks the model once more per answer, so answers start a little later. It is off at first.

### Attaching images and PDFs

Drop files on the page, paste into the input (Ctrl+V, ⌘V), or choose with 📎 to the left of the input, and they line up above the input. ✕ removes one. When you write and send, they are sent with the question (you can also send just the attachments without writing anything).

- **Images** (PNG, JPEG, WebP, GIF and others the browser can read) are shrunk to at most 1600px on the long side and converted to JPEG (PNG if transparent) before sending. Up to 8 per question. Only vision models (`ollama pull qwen2.5vl`, `gemma3` and so on) can read them. In the model list, vision models are marked 👁. Attaching an image in a conversation whose model can't read images disables the send button and shows names of vision models (clicking one changes the conversation's model)
- **PDFs** have their text extracted page by page in the browser (separated by "--- 3 ページ ---") and are sent. Up to 20MB. For pages without text, such as scanned PDFs, the tag shows "🖼 2 ページは文字がありません。画像にして送る" ("page 2 has no text; send it as an image"), and if checked, that page is turned into an image and attached as "報告.pdf の 2 ページ" (up to 8 together with images; unchecking sends only the text)
- **Text files** (`.txt`, `.md`, `.csv`, `.json`, code and so on) are sent as they are. Up to 5MB
- Attached text is limited to 100,000 characters per question in total. Over 8,000 characters, it warns that it may not fit in the model's context

Below a sent question, images are shown small, and PDFs and the like as tags like "📄 報告.pdf(12 ページ・3.4 万字)" (12 pages, 34,000 characters). Clicking opens the image itself or the extracted text. Attachments are stored in the conversation log and resent to the model every time, even when you keep asking in that thread (Ollama doesn't remember earlier images).

### Seeing and changing the context length

The amount a model can read at once (its context; Ollama's `num_ctx`) is limited, and when the text doesn't fit, Ollama silently drops the earlier messages. "📏 約 1,234 / 4,096 トークン(30%)" ("about 1,234 / 4,096 tokens") below the input is the estimate of what will be sent next (instructions, rules, memo, this thread's messages, the question being written and the attachments) and the context length.

- Over 75% it changes color, and over 100% it says "入りきらないので、前の発言が読まれません" ("it doesn't fit, so earlier messages won't be read"). You can still send
- After an answer, if what was sent was over half the context, it shows "このスレッドは長くなりました" ("this thread has gotten long"), and if it was nearly full, it warns that earlier messages may not have been read
- "📏 文脈の長さ(num_ctx)" in ⚙ chooses the length per conversation (up to the model's limit). With "Ollama の既定" ("Ollama's default"), `num_ctx` isn't sent. With "モデルの上限に合わせる" ("match the model's limit"), the length follows the model chosen at the top right: switching models changes the meter's maximum right away, and the next answer sends that model's limit as `num_ctx`. A longer context lets the model read earlier messages, but uses more memory and takes longer before the answer starts
- If you changed the default length on the Ollama side (`OLLAMA_CONTEXT_LENGTH` and so on), pass the same length with `--ollama-context` or `OLLAMA_CONTEXT_LENGTH` so the meter matches

### Exporting conversations

Pressing "Markdown" or "JSON" at "⬇ 書き出す" (export) under ⚙ downloads the open conversation as a file named after the conversation's title.

- **Markdown**: after the title, model, mode, names of the attached rules, instructions and memo, the questions and answers are listed thread by thread. Attachments are written by name only. Use it to read, hand to someone, or paste elsewhere
- **JSON**: holds the conversation's settings (model, instructions, temperature, repositories, memo and so on), the contents of the attached rules, and the messages of every thread (attachments as a list only). Use it to keep, or to read with other programs
- Checking "開いているスレッドだけ" ("only the open thread") exports just that thread
- The progress of answers (tool traces) is left out by default. Checking "途中経過(道具の跡)も入れる" ("include progress (tool traces)") includes it

From `curl` and so on, export with `GET /api/conversations/NUMBER/export` (`?format=json` for JSON, `?progress=1` to include progress).

### Remembering across conversations

"🗂 記憶" (memory) under ⚙ lists the things the model reads in every conversation. On each answer, they are added to the end of the instructions as "# 覚えていること" ("things I remember") (newest first, up to 4000 characters).

- When the conversation's model can use tools (🔧 in the model notebook), it gets the tools `remember` and `forget`. Ask like "keep your answers short, remember that", and the model saves it as one short sentence. If it's wrong, ask "forget that". The answer shows "🗂 覚えました: …" ("remembered: …")
- Under ⚙ you can add, edit and delete by hand. Unchecking "記憶を使う" ("use memory") neither adds them to the instructions nor gives the tools
- Each memory is up to 500 characters, and up to 200 are kept. Don't store secrets such as passwords (the model is asked not to either)
- 📒 メモ (memo) belongs to one conversation, and 📜 決まり (rules) are written by you. Memory is shared by every conversation, and the model can write it too

### Searching your documents

"📚 資料" (documents) under ⚙ holds named collections of files (PDF, text, Markdown, code). Attach a collection to a conversation, and the model searches it and answers from it.

1. Install an embedding model in Ollama first: `ollama pull nomic-embed-text` (for Japanese documents, `ollama pull bge-m3` is better)
2. Under ⚙ → "📚 資料", type a name and the embedding model and press "作る" ("create"). A collection made while a conversation is open is attached to it
3. Press "ファイルを足す" ("add files") and choose files. The page takes the text out (PDFs page by page, like attachments), and the server cuts it into pieces of 800 characters overlapping by 150, embeds them and stores them. Adding a file with the same name replaces it
4. Check "この会話で使う" ("use in this conversation") on the collections to use

- When the conversation's model can use tools (🔧), it gets the tool `search_documents` and searches on its own, as many times as it needs. The answer shows "📚 資料で『…』を探しました(N か所)" ("searched the documents for …")
- With a model that can't use tools, the five pieces closest to the question are found first and added before the question
- Either way the pieces are listed under "出典" ("sources") at the end of the answer as "📚 file name p.page"
- Pages without text (scanned PDFs) are skipped. Up to about 650,000 characters per file

### Using MCP server tools

"🔌 MCP サーバー" (MCP servers) under ⚙ holds [MCP](https://modelcontextprotocol.io/) (Model Context Protocol) servers. Use a server in a conversation, and a model that can use tools (🔧) answers with that server's tools.

1. An admin types a name and a URL (Streamable HTTP, e.g. `http://localhost:8000/mcp`) under ⚙ → "🔌 MCP サーバー", plus a token if needed (sent as `Authorization: Bearer …`), and presses "足す" ("add"). A server added while a conversation is open is used in it. Adding also connects, like "試す" ("test"), and lists the tools given to the model
2. Check "この会話で使う" ("use in this conversation") on the servers to use (everyone can choose for their own conversations)
3. A server without "変えられる" ("can change") checked is read-only: only tools marked read-only (`readOnlyHint`) are given to the model. Checked, tools that write or delete are given too, and used without confirmation

- Tools are given as `mcpNUMBER_NAME` (e.g. `mcp1_search`), with the server's name at the head of the description. In use, the answer shows "🔌 サーバー の 道具 を使っています" ("using the server's tool")
- If a server can't be reached, "🔌 MCP サーバー『…』につながりませんでした" ("couldn't connect to the MCP server") is shown before the answer, and the model answers with the other tools only
- A model that can't use tools isn't given the servers' tools (and is told so)
- Servers that run over standard input/output (stdio) can't be connected directly yet. Make them HTTP with [mcp-proxy](https://github.com/sparfenyuk/mcp-proxy) or the like

### Voice input and reading aloud

- Press 🎤 next to the input and speak: your voice is written into the input. Press it again to stop (sending also stops it). The language is the page's (Japanese)
- "🔊 読む" ("read") under an answer reads it aloud, skipping progress, code and sources. Check "🔊 答えが終わったら読み上げる" ("read answers aloud when they finish") under ⚙ to read every answer as it finishes (a setting of this browser)
- Both are browser features (Web Speech API) and are hidden in browsers without them (Firefox and others have no voice input)
- 🎤 works only when the page is opened on localhost or over https. From other machines, see "Opening over https from other machines (Tailscale Serve)"
- **Voice input in Chrome and Edge sends the audio to the browser maker's servers (Google, Microsoft) to turn it into text.** If your voice must not leave the machine, don't use 🎤 (Safari can sometimes do it on the device). Reading aloud uses the device's voices

### Using cloud APIs

Under ⚙, "☁ クラウドの API" ("cloud APIs") holds OpenAI-compatible APIs (OpenAI, OpenRouter, Groq, Together and others that answer at `/chat/completions`). There are none at first, and without any, ohanashi runs only on the local Ollama as before.

Cloud APIs are used with a pay-as-you-go **API key** from each provider (for Claude, a key from the Claude Console through Anthropic's OpenAI-compatible endpoint). Logins of subscriptions such as Claude.ai (Pro/Max) or ChatGPT are not supported: providers allow those only in their own apps, so putting them in another app breaks their terms. Each provider's terms apply as they are. Some free tiers use what you send to improve their models (for example the unpaid tier of the Gemini API), so don't send code or data you need to keep private there.

1. An admin writes a name (e.g. `OpenAI`), a URL (e.g. `https://api.openai.com/v1`) and an API key under ⚙ → "☁ クラウドの API", optionally the model names to show (separated by spaces or "、"), and presses "足す" ("add"). Adding connects and lists the usable models, like "試す" ("test") (without model names, all of `GET /models`)
2. The model menu shows `☁NAME/MODEL` (e.g. `☁OpenAI/gpt-4o-mini`). Choosing one sends that conversation's messages to that provider's API

- **A conversation with a ☁ model sends its content (instructions, rules, memories, attached images and documents, and tool results too) to the provider, outside this machine.** When the model is chosen, a note above the input says so
- Keys are set by an admin and shared by everyone (anyone can choose any ☁ model). Keys are never returned to the page or the API
- Thinking (`reasoning_content`), tool calls and images are sent and received in the OpenAI-compatible form. The conversation's temperature is passed, but the context length (`num_ctx`) is not
- The number of tokens used is shown under the answer if the provider returns `usage`
- **Cost meter and monthly budget.** An admin can set, per provider, the price per million input and output tokens (USD) and a monthly budget with "値段・上限" ("prices and budget") under ⚙ → "☁ クラウドの API". Each answer adds its tokens to the provider's usage for the month (in the local time of the machine running ohanashi), and the answer shows "☁ 約 $…" ("about $…") with the month's total. At 80% of the budget a warning is shown, and once the budget is used up, new answers with that provider's models stop with an error until the next month or until the budget is raised. With a price of 0 only tokens are counted; with a budget of 0 there is no limit
- **Weekly and 5-hour budgets.** Besides the monthly budget, a budget for the past 7 days and for the past 5 hours can be set the same way (useful for plans with short windows). Each is checked against the cost of the answers in that window
- **Switching models by budget.** In ⚙ → "🧭 役割" ("roles"), "🔁 計画役の代わり" ("planner fallbacks") lists models to answer with when the conversation's ☁ model is over a budget. The first one under its budgets answers, and a note above the answer says so

### Handing small tasks to a worker model

In a conversation that uses the sandbox, the conversation's model (the planner) can hand small, self-contained coding tasks to another model (the worker) with the tool `delegate_task`. For example, a ☁ model plans and reviews, and a local Ollama model writes the code.

1. Under ⚙ → "🧭 役割" ("roles"), add one or more models to "🔧 作業役" ("worker"). They can be Ollama or ☁ models. The first one under its budgets is used for each task, so a ☁ worker over budget is skipped for the next one. Remove them all to turn it off
2. Ask with "💻 砂場" ("sandbox") pressed. The planner writes a task card: the goal, what the worker must know (context), the files to read or change, and a check command that exits with 0 when the task is done
3. The worker gets only the card and the current content of the files, not the conversation. It works in the sandbox with `run` and `write_file`, up to `max_steps` tool calls (default 15, at most 30). The page shows "🔧 作業役: …" ("worker: …") for each of them
4. When the worker stops, the server runs the check and `git diff` in the sandbox. If "🔎 確認役" ("reviewer") has models, the first one under its budgets reads the card, the check result and the diff, and answers with a verdict (OK or needs changes, with notes)
5. The server returns the exit code, the output, the diff, the worker's note and the reviewer's verdict to the planner, which hands over a fix or fixes it itself

- If the files are larger than 24,000 characters in total, the card is not given to the worker, and the planner is asked to split the task
- `dir` and `files` must stay under `/work`
- A ☁ worker counts toward its provider's cost meter and budget
- When the planner is a ☁ model, the work done by the worker, the reviewer and the planner's fallback is counted as savings: the same tokens priced at the planner's model, minus what they actually cost. The summary of each task shows "☁ 約 $… 節約" ("about $… saved"), and ⚙ → "☁ クラウドの API" shows this month's savings, the split by role, and a bar chart of the past 30 days. It is an estimate

### Delegating from Claude Code

Claude Code can hand small tasks to a conversation's 🔧 worker through MCP. Claude Code plans and reviews, and the worker on the local Ollama writes the code. This works with Claude Code signed in with a Claude subscription (Pro/Max): Claude Code is used as it is, and ohanashi only adds an MCP tool to it. It can save part of the subscription's usage limits.

1. In a conversation, choose the worker (and if you like the reviewer) under ⚙ → "🧭 役割" ("roles"), and clone the repository into the conversation's work folder with "💻 砂場" ("sandbox")
2. Under ⚙ → "🔌 Claude Code からつなぐ" ("connect from Claude Code"), press "鍵を作る" ("make a key"). The key and the commands are shown only this once. In the folder of the repository (`作業/CONVERSATION_NUMBER/REPOSITORY`, relative to where ohanashi was started), run `claude mcp add --transport http ohanashi http://HOST:PORT/mcp --header "Authorization: Bearer KEY"`, then start `claude` there
3. Claude Code gets the tool `delegate_task` with a note on when to use it. Each call runs the worker in the conversation's sandbox, then the check, `git diff` and the reviewer, and returns them, just as in "Handing small tasks to a worker model". The worker sees the same folder as `/work`, so its changes are already in Claude Code's folder

- The key belongs to you and that conversation. Making a new key stops the old one, and "鍵を消す" ("delete the key") stops it too
- Without a worker, the tool answers that there is none. Claude Code then does the work itself
- A long task keeps the request open until it ends. If Claude Code gives up too early, raise its `MCP_TOOL_TIMEOUT` (milliseconds)
- Every delegated task is recorded: the time, where it came from (Claude Code, or the planner model in the page), the worker, the goal, the steps, the worker's tokens, the check's exit code, the reviewer's verdict and the seconds (`GET /api/delegations`)
- To estimate how much Claude Code's usage went down, run `python3 道具/委任集計.py` in the folder where ohanashi runs, after using it as usual for a week or more. It reads Claude Code's own records (`~/.claude/projects/…/*.jsonl`, with the tokens of every answer) and the delegation records, and compares Claude's usage per prompt in sessions that delegated with sessions that did not (`--days 14`, `--db ohanashi.利用者2.db --work 作業/利用者2` for other accounts, `--all`, `--json`)

### Searching the web

Web search uses a self-hosted [SearXNG](https://docs.searxng.org/) or [Ollama's web search API](https://docs.ollama.com/capabilities/web-search). If both are available, SearXNG is used. With neither, the "🌐 ウェブ" button can't be pressed.

**Nothing to set up with Docker or Podman.** If neither `--searxng` (`SEARXNG_URL`) nor `OLLAMA_API_KEY` is given and Docker or Podman is available, the app makes and starts the container `ohanashi-searxng` (`docker.io/searxng/searxng`, open only to this machine at `http://127.0.0.1:8888`) and uses it. Its settings (JSON answers allowed, limiter off) are written to the `searxng` folder next to the database. The first time, pulling the image takes a few minutes; after that it starts the existing container. To not do this, start with `--no-searxng`.

**Without Docker or Podman, the key goes in ⚙.** The first account can paste [Ollama's API key](https://ollama.com/settings/keys) in "🌐 ウェブ検索" under ⚙ (or in the setup checklist). It is stored in the database, used only for search, and never sent back to the page. `OLLAMA_API_KEY` takes precedence.

**Running SearXNG yourself** (no account or key needed). With Docker, run it like this.

```sh
mkdir -p searxng
docker run -d --name searxng -p 8888:8080 -v "$PWD/searxng:/etc/searxng" searxng/searxng
```

The first start creates `searxng/settings.yml`. To allow JSON answers, add the following at the end of the file (otherwise JSON requests are refused with 403), then `docker restart searxng`. If `server:` has `limiter: true`, make it `false`.

```yaml
search:
  formats:
    - html
    - json
```

If `curl 'http://localhost:8888/search?q=test&format=json'` returns JSON, it's ready. Then start with the SearXNG URL.

```sh
SEARXNG_URL=http://localhost:8888 kumu 実行
```

**Ollama's web search API**. Sign in at ollama.com, create an [API key](https://ollama.com/settings/keys), put it in the environment variable `OLLAMA_API_KEY`, and start.

```sh
OLLAMA_API_KEY=キー kumu 実行
```

On startup it says what it searches with, like "ウェブ検索: SearXNG(…)を使います。" ("web search: using SearXNG (…)"). SearXNG is tried once at startup, and if it can't be used, the reason is shown.

The search words (the last question) are sent from SearXNG to search services, or to ollama.com. For questions you don't want to leave your machine, don't press the button.

**The model searches on its own.** When web search is available and the conversation's model can use tools (🔧 in the model notebook), the model also gets the tools `web_search` (search with words it chooses) and `web_fetch` (read a page's text), even without the button. While it plans or answers, it searches when it needs facts it isn't sure about, and can search again with other words. The page shows "🔍 『…』を検索しています" ("searching for …") and "🌐 … を読んでいます" ("reading …"), keeps one line per search in the answer, and adds the pages found to the sources at the end. `web_fetch` reads the page directly from this machine, and doesn't read this PC or the local network (localhost, 127.x, 10.x, 172.16–31.x, 192.168.x, 100.64–127.x, `.local` and names without a dot). The search words the model chooses are sent like the button's. To not give the tools, start with `--no-web-tools`.

**How many results.** The number of results and how much text goes to the model follow the conversation's context length. Up to 8K tokens it is 3 results with up to 600 characters each and pages up to 3,000 characters; up to 32K (or when the length is Ollama's default), 5 results, 1,500 characters and 6,000 characters; above that, 8 results, 2,000 characters and 12,000 characters. As the conversation fills the context, the remaining room counts instead, so fewer and shorter results are given. The model can also ask for a number with `max_results` of `web_search` (more to compare many sources, fewer to check one fact), up to 5, 8 or 10 for the sizes above. The "🌐 ウェブ" button uses the number for the context length.

### Running code in the sandbox

With [Docker](https://www.docker.com/products/docker-desktop/) or [Podman](https://podman.io/) running, you can press "💻 砂場" next to the input. Docker is used if it answers, otherwise Podman (on Windows and macOS, a stopped Podman machine is started when the app starts). Sending with it on gives the model two tools.

- `run`: runs a shell command (up to 120 seconds each)
- `write_file`: writes a file

When the model calls a tool, it is carried out inside the conversation's container (`ohanashi-PORT-CONVERSATION_NUMBER`), and the result is returned to the model to continue answering (up to 30 times per answer). Written files and command output appear in the answer as they are. The container's `/work` is the same folder as the local `作業/CONVERSATION_NUMBER`, so you can open the resulting files locally.

Use it with tool-capable models (qwen3 and so on). The first use pulls the image (about 1GB for the default one; the answer shows "砂場のイメージ … を取ってきています" ("pulling the sandbox image")), so `docker pull ghcr.io/suru-lang/ohanashi-sandbox:latest` (or `podman pull …`) beforehand saves waiting. The container initially has no outside network, so `pip install` and `apt-get install` don't work. For conversations that need them, check "💻 砂場からインターネットにつなぐ" ("connect the sandbox to the internet") in the ⚙ settings. The next time the sandbox is used, the container is recreated with `--network bridge` (files in the work folder remain, but anything installed before is gone). To connect in every conversation, start with `--sandbox-network bridge`. For other languages, change the image, as in `--sandbox-image node:22`.

The container is removed when the conversation is deleted (the work folder remains). Commands the model runs are carried out without confirmation, so don't put important files in the work folder.

When files are created or changed in the work folder during an answer, links like "📄 報告.docx(24KB)" appear at the end of the answer. Clicking downloads them (PDFs and images open in the browser). Earlier files can also be downloaded from "📁 作業フォルダ" (work folder) in the ⚙ settings.

#### Making Word, PDF, Excel and PowerPoint files

The default sandbox image can make documents, so the model is also given the tool `make_document`. Ask "今の話を Word の報告にまとめて" ("sum this up as a Word report"), "PDF にして" ("make it a PDF"), "この表を Excel にして" ("make this table an Excel file") or "スライドにして" ("make it slides"), and the model writes the contents in Markdown and turns them into Word (docx), PDF, Excel (xlsx) or PowerPoint (pptx) inside the sandbox. The resulting file can be downloaded from the link at the end of the answer.

- Excel: each Markdown table becomes a sheet, named after the heading before it. `1,200`, `5%` and `¥980` become numbers, and cells starting with "=" like `=SUM(B2:B4)` become formulas
- PowerPoint: `#` is the title slide and each `##` is a slide (16:9), with bullet lists, text and code, plus one table or image

To build the image yourself (when changing `砂場/`):

```sh
docker build -t ohanashi-sandbox 砂場    # about 1GB; restart after building
```

The image is `python:3.12-slim` (Debian bookworm) plus pandoc, WeasyPrint, python-docx, openpyxl, python-pptx, matplotlib and Japanese fonts (Noto CJK) ([砂場/Dockerfile](砂場/Dockerfile)). Started without `--sandbox-image`, it uses `ohanashi-sandbox` if built locally, otherwise the published `ghcr.io/suru-lang/ohanashi-sandbox:latest` (the [砂場 workflow](.github/workflows/砂場.yml) pushes it from main), and says "砂場: … で、Word・PDF・Excel・PowerPoint を作れます" ("sandbox: Word, PDF, Excel and PowerPoint files can be made with …"). With an image without the label, like `--sandbox-image python:3.12-slim`, `make_document` isn't given. [起動.sh](起動.sh) rebuilds the image when `砂場/` changes (skipped without Docker). For elaborate documents with tables and charts, the model can also write python (python-docx, openpyxl, python-pptx, matplotlib) with `run`. If you built the image before, build it again (`起動.sh` rebuilds it automatically).

If the model writes "報告.docx を作成しました" ("created 報告.docx") without using a tool, it is asked once more to make it with the tool, and if that still fails, "⚠ ファイルはできていません" ("⚠ the file was not created") is shown.

### Reading GitHub repositories

Start with a GitHub token in the environment variable `GITHUB_TOKEN` (passed through the environment, it doesn't show up in `ps`).

```sh
GITHUB_TOKEN=github_pat_… kumu 実行
```

On startup it says "GitHub: 名前 としてつながりました。" ("GitHub: connected as NAME") (or, if the token is wrong, "注意: GitHub の鍵を確かめられませんでした(…)", "note: couldn't verify the GitHub token"). While running, add and remove repositories per conversation under "GitHub のリポジトリ" (GitHub repositories) in the page's ⚙ settings, choosing "読むだけ" (read only) or "読み書き" (read-write) for each. When adding, repositories the token can use are offered as candidates (writing `owner/NAME` adds one not among them).

Any repository can be added (whether it can be used depends on the token's permissions; without a token, public repositories can be read). Sending with "🐙 GitHub" next to the input turned on gives the model four tools.

- `github_repo`: the repository's settings (default branch, description, topics, labels)
- `github_tree`: the list of files (filterable by branch and folder; up to 400)
- `github_file`: a file's contents (up to 20,000 characters)
- `github_issues`: a list of issues and PRs (up to 50), or one body with its comments

The page shows only what was read, like "🐙 o/r の README.md を読みました(2 行)" ("read README.md of o/r (2 lines)"). The contents read are passed only to the model and are not saved with the answer.

The token is a fine-grained personal access token; give it read permission for Metadata, Contents, Issues and Pull requests on the repositories to read.

### Writing GitHub issues

If the conversation has a "読み書き" repository, the model is also given the tool `github_issue`. With `action`, it does the following.

- `create`: create an issue (title, body, labels)
- `update`: change the title, body and labels of an issue or PR
- `comment`: comment on an issue or PR
- `close`: close an issue (completed or not planned)
- `reopen`: reopen a closed issue

These are done without confirmation on the page. After writing, it leaves a one-line link in the answer, like "🐙 o/r に issue [#7](…) を作りました: 題" ("created issue #7 in o/r: TITLE"). Bodies and comments it writes end with "— ohanashi-ollama(モデル名) で書きました" ("written with ohanashi-ollama (MODEL)"). When it tries to write to a "読むだけ" repository, it doesn't write and returns the reason to the model.

The token for repositories to write needs read-write permission for Issues and Pull requests.

### Fixing GitHub repositories and making PRs

Sending with both "🐙 GitHub" and "💻 砂場" on gives two more tools.

- `github_clone`: clone the repository into the sandbox's `/work/NAME` (only the latest commit). Locally this is `作業/CONVERSATION_NUMBER/NAME`
- `github_push`: commit everything changed in `/work/NAME` and push it to a branch (read-write repositories only)

The model fixes the cloned files with `run` and `write_file` and checks them, pushes to a new branch like `ohanashi/fix-typo` with `github_push`, and creates a PR with `github_pr`. git runs on the server (locally), so this works even without git or a token in the container, and even if the container has no network. The commit name is the token owner's name and `NAME@users.noreply.github.com`, changeable with `--git-author "NAME <EMAIL>"`. Commit messages also end with "— ohanashi-ollama(モデル名) で書きました".

#### Tips for asking

Small models tend to write "push しました" ("pushed") or "PR を作りました" ("created the PR") without calling the tools, or write out tool calls as text (seen with qwen3-coder-next and qwen3.6:35b). The server reminds the model to check the results of push and PR, and asks again up to twice if it claims success without doing it, but asking like this is the most reliable.

- Name the tool, repository and branch: "github_push ツールを使って、ohanashi/add-c-hello-world ブランチに push してください" ("use the github_push tool to push to the ohanashi/add-c-hello-world branch"), "github_pr ツールを使って、ohanashi/add-c-hello-world ブランチから main ブランチに対して PR を開いてください" ("use the github_pr tool to open a PR from ohanashi/add-c-hello-world to main")
- Ask for clone → fix → push → PR one step at a time
- Use a new thread for each task ("＋ スレッド" in the header; in long threads, the model gets dragged along by earlier failures and made-up claims). Repository settings and what was cloned into the sandbox carry over
- Check whether the tools were really used by the title of the progress section ("途中経過(道具: github_push)", "progress (tools: github_push)") or the `[会話 番号] 道具 …` lines in the terminal that started it

#### Creating a token

1. In GitHub's [Settings → Developer settings → Personal access tokens → Fine-grained tokens](https://github.com/settings/personal-access-tokens/new), press "Generate new token"
2. Under "Repository access", choose only the repositories used in conversations
3. Under "Permissions" → "Repository permissions", choose the following
   - Read only: Metadata (Read-only, always included), Contents, Issues and Pull requests as Read-only
   - Writing issues: Issues as Read and write
   - Pushing and creating PRs: Contents and Pull requests as Read and write
4. Put the resulting token (`github_pat_…`) in `GITHUB_TOKEN` and start

**Note:** by default the page listens only on 127.0.0.1, so it can only be opened from the same machine. To open it from other machines (phones and so on), start with `--listen 0.0.0.0`. Then anyone on the same network can read the conversations, so use it only on networks you trust. If you use Tailscale, opening over https with [Tailscale Serve](#opening-over-https-from-other-machines-tailscale-serve) is safer. To keep pages from other sites from reading or writing conversations, requests whose `Origin` header differs from its own are refused.

## Tests

```sh
kumu 試験                   # tests of the conversation log (SQLite), reading Ollama's lines, web search, the web tools, arguments, GitHub permissions, combining rules, and work-folder files
node 道具/書式試験.js        # tests of the page's Markdown conversion
node 道具/道試験.js          # tests of the page's routes (#conversation/thread)
node 道具/頁試験.js          # tests of turning PDF pages without text into images
node 道具/通知試験.js        # tests of the notification contents and tab-title marks when an answer finishes
node 道具/文脈試験.js        # tests of the context-length meter (estimate, levels, choices)
node 道具/声試験.js          # tests of making and splitting the text to read aloud
python3 道具/文書試験.py     # tests of Excel and PowerPoint in the sandbox's 文書.py (needs pandoc, openpyxl and python-pptx)
python3 道具/委任集計試験.py  # tests of 道具/委任集計.py (adding up Claude Code's records and the delegation records)
```

Instead of a real LLM, a fake Ollama returning fixed answers ([道具/偽Ollama.suru](道具/偽Ollama.suru)) lets you run and check everything.

```sh
suru 道具/偽Ollama.suru &                       # http://localhost:11435
kumu 実行 -- --ollama http://localhost:11435 --db 出力/試し.db
OLLAMA_API_KEY=試し鍵 kumu 実行 -- --ollama http://localhost:11435 --web-search http://localhost:11435/api/web_search   # also try web search
kumu 実行 -- --ollama http://localhost:11435 --searxng http://localhost:11435   # try with SearXNG
```

The fake Ollama returns the last message with "おうむ返し: " ("parrot: ") in front, one character at a time. The model "偽-考える" ("fake-think") streams thoughts first, and questions containing "書式" ("format") get a Markdown sample. `/api/web_search` returns two results with the question in their titles if the key is `試し鍵`, and `/search?q=…&format=json` pretends to be SearXNG and returns six results. A model that received search results appends " [検索あり]" ("[searched]") to its answer, and one that received pieces of documents appends " [資料あり]" ("[documents]"). `/api/embed` answers only for the model "偽-埋め" ("fake-embed"), returning [number of "猫" (cat), number of "犬" (dog), 1] for each text; given `search_documents` and "資料で" ("in the documents"), it searches for "猫". Given the web tools and "調べて" ("look it up"), it calls `web_search` for "天気" ("weather"), and with "ページも読んで" ("read the page too") it then calls `web_fetch` for its own address (refused). Given GitHub tools and a question containing "GitHub", it reads `README.md` of `o/r`; with "issue を作って" ("make an issue") it creates an issue in `o/r`, with "issue を閉じて" ("close the issue") it closes #1 of `o/r`, and "clone して", "push して", "main に push して" and "PR を作って" call the respective tools; given sandbox tools and "決まりを置いて" ("put rules"), it creates the repository `/work/q` and `OHANASHI.md` with `run`. If instructions (system) arrived, it appends " [指示: …]" ("[instructions: …]"), and if a context length (`num_ctx`) arrived, " [文脈: …]" ("[context: …]"). Questions containing "発言の数" ("number of messages") get the number of questions received (" [問い 2]"), and thread-summary requests get "まとめ: 発言 N 個" ("summary: N messages"). The final `prompt_eval_count` is the number of characters of the received messages' JSON. The fake Ollama also pretends to be the GitHub API (`--github-api http://localhost:11435`, token `試し鍵`). GitHub Actions checks against it with curl and Node's WebSocket ([.github/workflows/試験.yml](.github/workflows/試験.yml)). When trying by hand, `sh 道具/試しログイン.sh 8080 STARTUP_LOG` creates and logs in a test account "試し" (password `試しの合言葉です`), and `curl -b 出力/クッキー8080 …` calls the routes.

The fake MCP server ([道具/偽MCP.suru](道具/偽MCP.suru), http://localhost:11446 with `suru 道具/偽MCP.suru`) answers in JSON at `/mcp` and in SSE at `/sse`, and asks for the token `試し鍵` at `/secure`. Its tools are `echo` (read-only), `add_note` (changes things) and `broken` (always fails). Given `mcp1_echo` and "MCP で" ("with MCP"), the fake Ollama calls `mcp1_echo`; given `mcp1_add_note` and "MCP でメモ" ("note with MCP"), it calls `mcp1_add_note`.

The fake OpenAI-compatible API ([道具/偽OpenAI.suru](道具/偽OpenAI.suru), http://localhost:11447/v1 with `suru 道具/偽OpenAI.suru`) asks for the key `雲鍵` and returns `gpt-偽` and `org/偽-2` at `/v1/models`. `/v1/chat/completions` streams SSE: the thought "考え中" ("thinking") and "おうむ返し: " ("parrot: ") plus the last question (with " [画像あり]", " [指示: …]" or " [温度 …]" when images, instructions or a temperature arrived). Given tools and "道具で" ("with a tool"), it calls `echo` in two fragments, and "失敗して" ("fail") gets an error.

## Structure

| File | Contents |
|---|---|
| [本体.suru](本体.suru) | The server: answers per route, WebSocket, streaming Ollama's answers to the browser |
| [会話帳.suru](会話帳.suru) | Stores conversations, threads and messages in SQLite |
| [利用者帳.suru](利用者帳.suru) | Stores accounts (names and password hashes) and login tokens in SQLite; password PBKDF2 and cookies |
| [書出.suru](書出.suru) | Exports conversations and threads as Markdown and JSON |
| [記憶.suru](記憶.suru) | Stores memory across conversations, and turns it into text for the instructions and the tools `remember` and `forget` |
| [MCP.suru](MCP.suru) | The MCP client (Streamable HTTP): storing servers, connecting, listing and calling tools, and turning them into tools for the model |
| [雲.suru](雲.suru) | Cloud APIs (OpenAI-compatible): storing providers, listing models, sending Ollama-library requests to `/chat/completions` and turning the streamed answer into Ollama notifications, recording usage per month and per answer, and checking the monthly, weekly and 5-hour budgets |
| [委任.suru](委任.suru) | `delegate_task`: the conversation's roles (worker, reviewer, planner fallback), the tool definition, turning a call into a task card, the scripts that read the files and run the check and `git diff`, the reviewer's prompt and verdict, and the text returned to the planner |
| [MCP窓口.suru](MCP窓口.suru) | The MCP server for Claude Code: keys per person and conversation (stored as SHA-256), reading JSON-RPC requests, and the answers to `initialize`, `tools/list` (`delegate_task`), `tools/call` and `ping` |
| [節約.suru](節約.suru) | Savings: recording, for each piece of work handed to a cheaper model, what it would have cost on the conversation's ☁ model and what it cost, and adding them up for this month, by role and by day |
| [資料.suru](資料.suru) | Document collections: cutting text into pieces, storing embeddings, searching by cosine similarity, and the tool `search_documents` |
| [詰替.suru](詰替.suru) | Turns the log's conversations and messages into messages and requests of the Ollama library, and estimates the amount (tokens) sent |
| [ウェブ検索.suru](ウェブ検索.suru) | Searches with SearXNG or Ollama's web search API and makes instructions and sources for the model |
| [ウェブ道具.suru](ウェブ道具.suru) | The tools with which the model searches the web on its own (`web_search` and `web_fetch`): reading pages, taking the text out of HTML, refusing local addresses |
| [砂場.suru](砂場.suru) | Creates the sandbox (a Docker or Podman container) and carries out the model's tool calls |
| [作業ファイル.suru](作業ファイル.suru) | Lists files in the sandbox's work folder, finds what was created during an answer, and makes them downloadable from the page |
| [砂場/](砂場/) | The document-capable sandbox image `ohanashi-sandbox` (`Dockerfile`, `文書.py` turning Markdown into docx, PDF, xlsx and pptx, and `文書.css` for the PDF's look) |
| [補足.suru](補足.suru) | Note rules: applies each rule to the latest question and turns the lines into a note for the model |
| [日付補足.suru](日付補足.suru) | The date rule: turns 今日, 来週の金曜, 3日後 and similar words into dates in the user's time zone |
| [反芻.suru](反芻.suru) | Rumination: the instructions and question for re-reading the question before answering, the JSON schema, reading the answer, deciding whether to ask back, and the text passed before the question |
| [規則.suru](規則.suru) | Combines the rules attached to the conversation and the repository rule files in the work folder (`OHANASHI.md` and so on) into one instruction for the model |
| [GitHub道具.suru](GitHub道具.suru) | The GitHub tools (reading repositories, trees, files and issues; writing issues and PRs) and permissions for the conversation's repositories |
| [GitHub作業.suru](GitHub作業.suru) | Tools that clone into the sandbox's work folder and commit and push changes (git runs locally) |
| [設定.suru](設定.suru) | Startup arguments and `OLLAMA_HOST`, `OLLAMA_API_KEY`, `SEARXNG_URL`, `GITHUB_TOKEN` |
| [ブラウザ.suru](ブラウザ.suru) | Opens the page in the default browser after starting (`--open`) |
| [インストーラ/ohanashi.iss](インストーラ/ohanashi.iss) | The Windows installer (Inno Setup), built by the Windows workflow |
| [検索箱.suru](検索箱.suru) | Runs SearXNG in a container for web search, and stores the Ollama API key set in ⚙ |
| [更新.suru](更新.suru) | The app version (`アプリ版`); checks GitHub Releases for a new version and reinstalls with the installer |
| [準備.suru](準備.suru) | Starts Ollama if it doesn't answer, reads the GPU memory, picks the recommended model and relays pulling it |
| [起動.sh](起動.sh) | Builds and runs, and updates and restarts when asked from the page or when there are new commits |
| [画面/](画面/) | HTML, CSS and JavaScript (`書式.js` converts Markdown, `道.js` handles `#conversation/thread` routes, `添付.js` attaches images and PDFs, `資料.js` manages document collections, `MCP.js` manages MCP servers, `雲.js` manages cloud API providers, `頁.js` reads PDFs page by page, `通知.js` builds the notification when an answer finishes, `文脈.js` builds the context-length meter, `声.js` handles voice input and reading aloud, `準備.js` shows the setup checklist, `検索.js` stores the web search key, `入口.html` is the login page, `アカウント.html` manages passwords and accounts) |
| [画面/外/pdfjs/](画面/外/pdfjs/) | [pdf.js](https://github.com/mozilla/pdf.js) for extracting PDF text (`legacy/build/pdf.min.mjs`, `pdf.worker.min.mjs` and `cmaps/` of pdfjs-dist 4.10.38; Apache-2.0, [LICENSE](画面/外/pdfjs/LICENSE)) |

Dependencies are [suru-lang/http](https://github.com/suru-lang/http) (HTTP, WebSocket, HTTP and HTTPS clients), [suru-lang/sqlite](https://github.com/suru-lang/sqlite), [suru-lang/github](https://github.com/suru-lang/github) (the GitHub API) and [suru-lang/ollama](https://github.com/suru-lang/ollama) (the Ollama API).

### Server routes

Routes other than `/api/auth`, and `/ws`, are only for logged-in people (cookie `ohanashi_session`; 401 without it). Numbers of conversations, threads, rules and attachments are numbers within each person's log.

| Route | Answer |
|---|---|
| `GET /api/auth` | The logged-in person `{"user":{"id":…,"name":…,"admin":bool} or null,"setup":whether there is no one yet}` |
| `POST /api/auth/login` | Log in `{"name":…,"password":…}`. Gives the cookie; 401 if wrong |
| `POST /api/auth/setup` | Create the first account `{"code":setup key,"name":…,"password":…}` (only while there is no one yet) |
| `POST /api/auth/logout` | Log out |
| `PUT /api/auth/password` | Change your own password `{"current":…,"password":…}` (logins on other machines end) |
| `GET・POST /api/users` | Administrator only. The list of accounts `[{"id":…,"name":…,"admin":bool,"created":…}, …]`; create an account `{"name":…,"password":…}` |
| `PUT・DELETE /api/users/NUMBER` | Administrator only. Change the password `{"password":…}` (all of that person's logins end); delete the account (the first account can't be deleted; the conversation file is kept) |
| `GET /api/github/repos` | Candidate repositories to add to conversations (those the token can use) `{"repos":[…]}` |
| `GET /api/info` | Where Ollama is and its version, and whether web search and the sandbox are available `{"ollama":…,"version":…,"web":bool,"sandbox":bool,"documents":bool (whether the sandbox can make documents),"github":bool,"githubRepos":[…],"githubUser":…}` |
| `GET/POST /api/update` | New versions (first account only, with `--update-from-releases`). GET gives `{"current":…,"latest":…,"available":bool}` (`"error"` if it couldn't check); POST downloads the new installer, starts it silently and ends the app `{"updating":version}` |
| `GET/PUT /api/search-key` | The Ollama web search key set in ⚙ (first account only). `PUT {"key":…}` stores it (`""` deletes it). Answers `{"set":bool,"source":"searxng"\|"env"\|"saved"\|""}`, never the key |
| `GET /api/status` | Whether Ollama answers, and the models loaded in memory now (Ollama's `/api/ps`) `{"ok":true,"loaded":[{"name":…,"size":bytes,"vram":bytes on the GPU,"expires":…}, …]}` or `{"ok":false,"error":…}` (always 200). The page asks it while waiting for an answer |
| `GET /api/models` | Names of installed models, the model notebook and recommendations `{"models":[…],"catalog":[{"name":…,"capabilities":["completion","vision",…],"size":bytes,"family":…,"params":billions,"quantization":…,"context":…,"summary":…,"scores":{"coding":…,"chat":…,"japanese":…,"reasoning":…} or null,"notes":…,"researcher":…,"researched":time,"failed":bool,"manual":bool},…],"recommended":{"会話":{"name":…,"reason":…},"コーディング":{…}}}`. Models of ☁ providers are added to `models` too, with `"cloud":provider name` in `catalog` |
| `PUT /api/models` | Edit the model notebook by hand `{"name":…,"summary":…,"scores":{…},"notes":…}` (with `"manual":false`, stop hand-editing and re-research next time) |
| `GET /api/setup` | GPU memory and the recommended model `{"gpu":{"memory":GB,"source":"NVIDIA"/"Apple"/""},"recommended":{"name":…,"size":GB}}` |
| `POST /api/models/pull` | Pull a model `{"name":…}` (administrator only). Streams one JSON per line (`{"status":…,"total":…,"completed":…}` or `{"error":…}`) and ends with `{"done":true}` |
| `POST /api/models/research` | Re-research `{"name":… (all if omitted),"researcher":… (chosen if omitted)}`. Progress is in `/api/info`'s `"catalog":{"state":…,"done":…,"total":…,"researcher":…,"message":…}` |
| `GET /api/conversations` | The list of conversations (most recently talked first; `"threads"` is the number of threads) |
| `POST /api/search` | Threads whose title or messages contain the words `{"q":…}` → `[{"id":conversation,"thread":thread,"title":…,"threadTitle":…,"snippet":…}, …]` |
| `POST /api/conversations` | Create a conversation together with its first thread `{"model":…,"mode":"会話" or "コーディング","rules":[rule numbers, …]}` (without `rules`, the default rules and the mode's occasion rules are attached; without `model`, the model notebook's recommendation) |
| `GET・PUT・DELETE /api/conversations/NUMBER` | Read the conversation (settings and `"threads":[{"id":…,"title":…,"updated":…}]`); change the title, model, instructions, temperature, sandbox network (`"network":bool`), GitHub repositories (`"repos":[{"repo":…,"write":bool}]`), memo (`"memo":…`, up to 8,000 characters), mode (`"mode":…`; changing it reattaches the occasion rules) attached rules (`"rules":[rule numbers, …]`, combined in this order) context length (`"context":tokens`, 0 for Ollama's default, -1 to match the model's limit) and whether to think over the question first (`"reflect":bool`); delete it (threads and messages too) |
| `GET・POST /api/rules` | The list of rules `[{"id":…,"name":…,"default":bool,"length":characters,"updated":…,"uses":number of conversations attached,"scene":occasion}, …]`; create a rule `{"name":…,"content":…,"scene":"" or "いつも" or "会話" or "コーディング"}` (the older `"default":bool` also works) (names up to 100 characters, contents up to 8,000) |
| `GET・POST・PUT /api/memories` | Read memory across conversations `{"enabled":bool,"memories":[{"id":…,"content":…,"conversation":the conversation it was learned in (0 if added by hand),"updated":…}, …]}`, add `{"content":…}` (up to 500 characters), or turn it on or off `{"enabled":bool}` (all return the list) |
| `PUT・DELETE /api/memories/NUMBER` | Rewrite a memory `{"content":…}` or delete it (both return the list) |
| `GET・POST /api/collections` | The list of document collections `[{"id":…,"name":…,"model":…,"documents":…,"chunks":…}, …]`; create one `{"name":…,"model":embedding model}` (`nomic-embed-text` if omitted; returns the list) |
| `DELETE /api/collections/NUMBER` | Delete a collection with its documents and pieces (returns the list) |
| `GET・POST /api/collections/NUMBER/documents` | The collection's documents `{"collection":…,"documents":[{"id":…,"name":…,"chars":…,"chunks":…,"pages":…}, …]}`; add one `{"name":…,"text":…}` or, for a PDF, `{"name":…,"pages":[text of each page, …]}` (cut and embedded; a document with the same name is replaced; 502 if the embedding fails) |
| `DELETE /api/collections/NUMBER/documents/NUMBER` | Delete a document (returns the documents) |
| `GET・PUT /api/conversations/NUMBER/collections` | The collections attached to the conversation (in the shape of the list of collections); attach `{"collections":[numbers, …]}` |
| `GET・POST /api/mcp` | The list of MCP servers `[{"id":…,"name":…,"url":…,"token":whether it has a token,"write":bool}, …]` (the token itself is never returned); add one `{"name":…,"url":…,"token":…,"write":bool}` (admins only; returns the list) |
| `PUT・DELETE /api/mcp/NUMBER` | Change a server (only the items in the body); delete it (admins only; returns the list) |
| `POST /api/mcp/NUMBER/test` | Connect to the server and return the tools given to the model `{"tools":[{"name":…,"description":…}, …]}` (admins only; 502 if it can't connect) |
| `GET・PUT /api/conversations/NUMBER/mcp` | The MCP servers used in the conversation (in the shape of the list); choose again `{"servers":[numbers, …]}` |
| `GET・PUT /api/conversations/NUMBER/roles` | The conversation's roles `{"workers":[…],"reviewers":[…],"fallbacks":[…]}`: candidate models for the worker, the reviewer and the planner's fallback. The first one under its budgets is used. `PUT` changes only the fields in the body |
| `GET・PUT /api/conversations/NUMBER/worker` | The first worker candidate `{"worker":model name}`; `PUT` makes it the only candidate (`""` turns it off) |
| `GET・POST・DELETE /api/conversations/NUMBER/connect` | The key for Claude Code `{"enabled":whether there is a key,"folder":the conversation's work folder,"token":""}`. `POST` makes a new key (the old one stops working) and returns it in `token` only this once; `DELETE` deletes it |
| `POST /mcp` | MCP (Streamable HTTP) for Claude Code, with `Authorization: Bearer KEY` instead of the login cookie: `initialize`, `tools/list`, `tools/call` (`delegate_task`) and `ping` in JSON, `202` for notifications. A wrong key gets `401`, `GET` gets `405` |
| `GET /api/delegations?days=N` | Delegated tasks of the past N days (default 30, only your own) `{"delegations":[{"time":…,"conversation":…,"from":"Claude Code" or the planner model,"worker":…,"goal":…,"steps":…,"max_steps":…,"prompt_tokens":…,"output_tokens":…,"exit":…,"review":"ok" / "ng" / "?" / "","seconds":…}, …]}` |
| `GET・POST /api/providers` | The list of ☁ cloud API providers `[{"id":…,"name":…,"url":…,"token":whether it has a key,"models":[…],"prices":{"input":USD per million tokens,"output":…},"budget":monthly USD (0 = none),"budget_week":USD for the past 7 days,"budget_5h":USD for the past 5 hours,"usage":{"input":tokens this month,"output":…,"usd":…,"usd_week":…,"usd_5h":…}}, …]` (the key itself is never returned); add one `{"name":…,"url":…,"token":…,"models":[…],"prices":{…},"budget":…,"budget_week":…,"budget_5h":…}` (admins only; names can't contain `/` or `☁`; returns the list) |
| `PUT・DELETE /api/providers/NUMBER` | Change a provider (only the fields in the body) or delete it (admins only; returns the list) |
| `POST /api/providers/NUMBER/test` | Connect to the provider and return the usable models `{"models":["☁NAME/MODEL", …]}` (admins only; 502 if it can't connect) |
| `GET /api/savings` | Estimated savings `{"month":{"would":USD on the ☁ model,"actual":USD paid,"saved":…,"tokens":…},"roles":[{"key":"worker" / "reviewer" / "fallback",…}],"days":[{"key":"YYYY-MM-DD",…}]}` (days are the past 30 days that have records; only your own) |
| `GET・PUT・DELETE /api/rules/NUMBER` | Read the rule `{"id":…,"name":…,"content":…,"default":bool,"scene":…}`; change it (only the items in the body); delete it (it is detached from conversations) |
| `GET /api/conversations/NUMBER/files` | The list of files in the sandbox's work folder (`作業/CONVERSATION_NUMBER`) `{"files":[{"path":…,"size":…,"modified":…,"dir":bool}, …],"truncated":bool}` (excluding `.git`; cloned repositories only by folder name; up to 500) |
| `GET /api/conversations/NUMBER/files/PATH` | A file in the work folder (`Content-Disposition: attachment`; PDFs and images `inline` with `?view=1`) |
| `GET・POST /api/conversations/NUMBER/threads` | The list of threads; create a thread `{"title":…}` (optional) |
| `GET・PUT・DELETE /api/threads/NUMBER` | Read the thread `{"id":…,"conversation":…,"title":…,"messages":[…]}`; change the title; delete it (the conversation's last thread can't be deleted) |
| `POST /api/threads/NUMBER/messages` | Add a message `{"role":"user" or "assistant","content":…}`. Questions can carry `"attachments":[{"kind":"image","name":…,"type":"image/jpeg","data":"base64…"}, {"kind":"text","name":…,"type":…,"text":…,"pages":…}]`. Messages in a thread's contents carry an index of their attachments `"attachments":[{"id":…,"kind":…,"name":…,"type":…,"pages":…,"chars":…}]` |
| `GET /api/attachments/NUMBER` | An attachment: the file itself for images, the extracted text (`text/plain`) for documents |
| `DELETE /api/threads/NUMBER/last-answer` | Delete the last answer (when regenerating) |
| `GET /api/threads/NUMBER/context` | The estimate of what will be sent next and the context length `{"limit":length used,"set":the conversation's num_ctx (0 means not sent, -1 means the model's limit),"default":Ollama's default,"max":the model's limit (0 if unknown),"estimate":estimated tokens,"prompt":tokens sent in the previous answer}` |
| `GET /api/conversations/NUMBER/export`, `GET /api/threads/NUMBER/export` | Export the conversation (or just the thread). Markdown (`text/markdown`) by default, JSON with `?format=json`: `{"format":"ohanashi-export","version":1,"conversation":{the conversation's contents, with "threads" as a list of thread contents},"rules":[{"id":…,"name":…,"content":…}, …]}`. `?progress=1` includes the progress of answers. Sent with `Content-Disposition: attachment`, the file named after the conversation's title |
| `POST /api/conversations/NUMBER/messages`, `DELETE /api/conversations/NUMBER/last-answer` | Routes of the earlier version. Add a message to the conversation's most recently created thread / delete the last answer, and return the thread's contents |
| `GET /ws` (WebSocket) | Each time `{"thread":NUMBER}` arrives, sends that thread's messages to Ollama with the conversation's settings and streams the answer (with only `{"conversation":NUMBER}`, that conversation's newest thread). With `"summary":true`, streams a summary of the thread (not stored). With `"web":true` too, searches the web first. `"code":true` gives the sandbox tools, `"github":true` the GitHub tools. When web search is available and the model can use tools, it always gives the web tools. `"tz":MINUTES` is the UTC offset used for the date notes ("Dates in your question"). If the conversation thinks over the question, `{"reflect":{"intent":…,"confidence":…,"rewrite":…,"missing":[…],"plan":[…],"asked":bool}}` comes first ("Thinking over the question first") |
| `POST /api/chat` | The same, for when WebSocket can't be used (one JSON per line) |

Streamed answers are individual JSON objects: `{"content":…}` (more of the answer), `{"thinking":…}` (thoughts), `{"stats":{"tokens":…,"seconds":…,"prompt":tokens of the text sent}}` and `{"error":…}`. Before sending to Ollama, it sends `{"context":{"limit":the context length used}}`. After a web search, it first sends `{"sources":[{"title":…,"url":…}, …]}` (or `{"notice":…}` if the search failed). When sandbox tools are used, it sends `{"running":…}` before and `{"tool":{"name":"run","command":…,"output":…,"code":…}}` or `{"tool":{"name":"write_file","path":…,"content":…,"output":…}}` after (`make_document` sends `{"tool":{"name":"make_document","path":…,"format":…,"output":…}}`). When files in the work folder were created or changed during the answer, it sends `{"files":[{"path":…,"size":…}, …]}` at the end. GitHub tools send `{"running":"🐙 …を読んでいます"}` ("reading …") and `{"tool":{"name":"github_file","summary":…}}` (without the contents). The web tools send `{"running":"🔍 『…』を検索しています"}` and `{"tool":{"name":"web_search","summary":…,"sources":[{"title":…,"url":…}, …]}}` (`web_fetch` too). With collections attached, a model that can use tools gets `search_documents` (`{"running":"📚 資料で『…』を探しています"}` and `{"tool":{"name":"search_documents","summary":…,"sources":[{"title":"📚 報告.pdf p.3","url":"資料:document:page"}, …]}}`); for other models the pieces are found first and sent as `{"sources":[…]}`. In a conversation using MCP servers, a model that can use tools gets the tools `mcpNUMBER_NAME` (`{"running":"🔌 …を使っています"}` and `{"tool":{"name":"mcp1_…","summary":…}}`), and a server that can't be reached is reported with `{"notice":…}`. Over WebSocket, `{"done":true}` is sent last.

## Decisions

### Storing conversations

1. **Conversations are stored in SQLite on the server.** The tables are `会話` (number, title, model, instructions, temperature, created, updated) and `発言` (conversation, role, content, created). Times are UNIX seconds. A negative temperature means the model's default temperature.
2. **The page saves the messages.** The page saves the question before sending it, and the answer when it has finished arriving (when stopped, the answer so far). When streaming an answer, the server reads the conversation's messages from the database and sends them to Ollama. If not a single character of the answer arrived, the answer isn't saved, so "Again" can ask the same question again.
3. **The title comes from the first question.** When the first question is added to a conversation with an empty title, the first 40 characters of its first line become the title. Click the title on the page to change it.
4. **Thoughts aren't saved.** A thinking model's thoughts (`thinking`) are only shown on the page and are not included in the messages sent next (as Ollama recommends).
5. **Search uses LIKE.** It returns up to 100 conversations whose title or message contents contain the words, most recently talked first. `%`, `_` and `\` are searched as plain characters, and English letters are case-insensitive. The text around the words in the first message found is shown in the list.
6. **The database is opened and closed for each request.** The database isn't kept open while an answer streams. Concurrent writes wait with `busy_timeout`.

### Threads

1. **Threads go under conversations.** Like a Claude project, a conversation is a container for settings (model, instructions, temperature, sandbox network, GitHub repositories), and you make a thread for each topic. The table `スレッド` (number, conversation, title, created, updated) was added, and a `スレッド` column was added to `発言`. Since settings live in the conversation, a new thread can use the repositories and so on without adding them again.
2. **Only the thread's messages are sent to the model.** The conversation's instructions go first as before, but messages from other threads are not sent. A long conversation makes the text sent long, so the answer takes longer to start, and the model gets dragged along by earlier topics and failures. Whether an earlier answer did a push or PR (as in the item "Have the model check after a push or PR, and redo it if it failed") is also looked at within that thread.
3. **Conversations from the previous version move into a first thread.** At startup, one thread (titled with the conversation's title) is made for each conversation without threads, and the messages without a thread are attached to it. However many times it starts, nothing happens from the second time on.
4. **The sandbox and work folder are per conversation.** Neither the container (`ohanashi-port-conversation number`) nor `作業/conversation number` changes. A repository cloned in one thread can be changed and pushed in the next. On the other hand, two threads using the sandbox at the same time use the same container.
5. **The old routes remain.** `/api/conversations/number/messages`, `/last-answer` and WebSocket's `{"conversation":number}` act on the conversation's most recently created thread. This keeps a page from the previous version that is still open able to talk.
6. **Titles are per thread.** When the first question is added to a thread, the first 40 characters of its first line become the thread's title (and the conversation's title too, if it is empty).
7. **A conversation's last thread can't be deleted.** To avoid conversations without threads, deleting the last one deletes the whole conversation.
8. **The page's route is `#conversation/thread`.** Reloading opens the same thread. A `#conversation` link from the previous version opens the conversation's most recently talked thread. Reading and writing the route is collected in `画面/道.js` and checked with `node 道具/道試験.js`.
9. **The list shows threads under the open conversation.** Only when there are two or more threads, they are listed under the open conversation, most recently talked first. Other conversations stay folded, showing only the number of threads. When searching conversations, the threads found are listed as "conversation title › thread title".
10. **The heading has two titles.** The large one is the thread's title, and the small one before it is the conversation's; click either to change it. The conversation's contents (`GET /api/conversations/number`) return only the settings and the list of threads; messages are read from the thread's contents.
11. **Answers are stored in their own thread.** If another thread is opened while an answer arrives, the answer stops as before, but the answer so far is stored in the thread that asked.
12. **The conversation's memo carries over to the next thread.** A `メモ` column (up to 8000 characters) was added to conversations, and when sending, it is added after the conversation's instructions as "## これまでのスレッドで分かったこと" ("what the earlier threads found"). Instead of sending other threads' messages, this passes on decisions (branch names, how to run tests and so on) briefly. It is kept separate from the instructions (how to answer) so that text added from answers doesn't rewrite instructions a person wrote.
13. **"Add to memo" adds only the answer.** An answer's "Add to memo" adds the answer without the progress (thoughts and tool traces) to the end of the memo, saves it, and opens ⚙ to show it. Over 8000 characters, it doesn't save and asks you to shorten it.
14. **A long thread suggests a new thread.** When the number of tokens of the text sent, which Ollama returns at the end of an answer (`prompt_eval_count`; `prompt` in `stats`), exceeds half the context length used (see "Context length"), "このスレッドは長くなりました" ("this thread has gotten long") and "まとめて新しいスレッドへ" ("summarize into a new thread") appear below the answer. When it is nearly full (95% or more), it warns that earlier messages may not have been read. Once closed, it doesn't appear again in that thread.
15. **A summary is streamed, not stored.** Sending `{"thread":number,"summary":true}` over WebSocket adds the question "summarize to hand over to the next thread" after the thread's messages (without tool traces), and streams the answer without tools. For a long thread, only the first 4 and last 30 messages are sent. The page shows the summary in an editable box, and you can choose "put it at the head of a new thread" (the first message of a thread titled "title の続き", "continuation of title") or "add it to the memo and go to a new thread". Nothing is added to the original thread. Summarizing takes time, so instead of waiting on a separate route, it streams like an ordinary answer.

### The page

1. **The page is a single page.** The open conversation is `#number` in the route, so reloading opens the same conversation.
2. **Markdown uses a small converter of its own.** It loads no outside library, so it works without a network. All text is escaped as HTML first and formatting is applied afterward, so HTML in an answer shows as text. Links are http and https only.
3. **The Enter that confirms IME conversion doesn't send.** Chrome sets `isComposing` on the confirming Enter, but Safari fires `compositionend` first and then a keydown without `isComposing`. An Enter with `isComposing`, with keyCode 229, or within 150 milliseconds of `compositionend` is taken as confirmation and doesn't send (because with Safari and ATOK on macOS, the confirming Enter was sending).
4. **Stopping closes the WebSocket.** The server fails at its next send and closes the connection to Ollama too (Ollama also stops making the answer). It reconnects on the next send.
5. **Progress is shown folded.** Thoughts, tool traces (command output and written files in `~~~~`, and lines starting with "📝 " or "🐙 "), and the model's text between them go into a "途中経過" ("progress") box that starts closed; only the answer after the last tool trace is shown open. No marks are added to the saved answer; loaded conversations are split by recognizing the same shapes (`途中を分ける` in `書式.js`). While an answer arrives, the box's title shows what is happening now ("💻 動かしています: …", "running: …", and so on). When a conversation search finds something inside the progress, the box opens.
6. **Tool traces get an invisible mark.** After a tool trace, a line "道具:name" ("tool:name") starting with an invisible character (U+2063) is added and saved; progress is split by this mark, and the box's title shows the names of the tools used ("途中経過(道具: github_pr)"). This character is removed from the model's text. This is because when the model wrote text resembling a tool trace, like "🐙 … PR を作りました" ("created a PR"), it looked as if a tool had been used. Earlier answers without the mark are split by the shapes in 5. When the model's text leaves a ``` open, it is closed before the tool trace.

### Web search

1. **Uses Ollama's web search API.** The search service is the one for which people using Ollama can most easily get a key. It sends `{"query":…,"max_results":5}` to `POST https://ollama.com/api/web_search` with `Authorization: Bearer key`. It connects with the http library's HTTPS (OpenSSL), checking the certificate and name.
2. **It searches for the last question as it is.** Having the model make the search words (a tool call) would only work with models that can use tools and would run the model twice per answer, so for now the question is sent as it is.
3. **Results are passed as instructions (system) right before the question.** It lists "[1] title, URL, contents (up to 1500 characters)" and asks for sources by number. These instructions aren't saved, so they aren't passed with the next question (if the button is on then, it searches again).
4. **Sources are saved with the answer.** When the page receives `sources`, it adds a numbered "出典" ("Sources") list (Markdown links) to the end of the answer and saves the whole thing. Sources remain after reloading, and the model sees them with the next question.
5. **It answers even if it can't search.** With no key, a wrong key, or no connection, it sends `{"notice":…}` and answers without searching. The page shows the notice above the answer.
6. **The browser remembers the button's state.** One state is kept in `localStorage`, not per conversation.
7. **SearXNG works too.** For when ollama.com can't be reached or you don't want to make an account, a self-hosted SearXNG's JSON API (`GET /search?q=…&format=json`) can also be used. The question is sent with each UTF-8 byte as `%XX`, and the first five results are used. The result's shape (`title`, `url` and `content` in `results`) is the same as Ollama's API, so it is handled the same way from there. If `SEARXNG_URL` is set, it is used before the Ollama key.

### Sandbox

1. **One container per conversation.** The first time the sandbox is used, it is made with `docker run -d … sleep infinity`, and after that commands run with `docker exec`. Within the same conversation, files written and things installed earlier remain. Even after restarting the server, a running container is used as it is.
2. **No outside connection, no overuse.** The default is `--network none`, with `--memory 2g --cpus 2 --pids-limit 512 --security-opt no-new-privileges`. Each command is stopped with `timeout 120`. Output returned to the model is up to 8000 characters (if longer, the first and last 4000 each).
3. **Only two tools.** `run` (sh -c) and `write_file`. Reading a file can be done with `cat` in `run`, so tools are kept few so the model doesn't get confused.
4. **The server repeats the tool loop.** When the model returns `tool_calls`, the server carries them out in order, adds `role: "assistant"` (the calls) and `role: "tool"` (the results) messages, and sends to `/api/chat` again. This repeats until the model stops calling tools or reaches 30 times (it was 10 at first, but cloning, changing, checking, pushing and making a PR in a row reached it). When it stops at the limit, sending "続けて" ("continue") continues.
5. **Traces are saved with the answer.** When the page receives `tool`, it adds the written files and command output to the answer as Markdown code blocks (in `~~~~`) and saves the whole thing. With the next question, the model also sees what ran before. The intermediate `tool` messages themselves aren't saved.
6. **Commands run with 「プロセス」.** It uses `命令出力取得する`, `命令変換する` and `命令実行する` of the standard 「プロセス」, and the output includes standard error (`(命令) 2>&1`). Before, 「プロセス」 and 「ファイル」 (loaded by the http library) declared C's `fread` with different types and couldn't be loaded together, so commands ran with `system` and a temporary file in `/tmp`. Suru 0.7.0 fixed that (suru-lang/suru#120), so it now uses 「プロセス」. Output is read through popen, so no temporary file is needed, and two requests can no longer use a temporary file of the same name at the same time.
7. **The network is chosen per conversation.** If the conversation's `network` is true, the container is made with `bridge`; if false, with the value of `--sandbox-network` (default `none`). Even if the container is running, it is remade if the network seen by `docker inspect` differs. When the conversation table has no `網` column (made by an earlier version), it is added with `ALTER TABLE` at startup.

### Docker and Podman

1. **Podman works the same as Docker.** Podman is free for any company and needs no daemon, and on Windows it runs on WSL2 (Hyper-V on PCs where WSL is blocked). Its CLI takes the same options (`run -d --network --memory -v`, `exec -i`, `inspect -f`, `rm -f`), so only the command name changes. The version is read with `docker version --format {{.Server.Version}}` or `podman info --format {{.Version.Version}}`.
2. **It is chosen at startup.** `--container-engine` if given. Otherwise `docker` if it answers, then `podman` (on Windows also `%ProgramFiles%\RedHat\Podman\podman.exe`, for before it is on PATH). If Podman doesn't answer on Windows or macOS, `podman machine start` is run (`podman machine init` first if there is no machine).
3. **The engine runs without a shell, from a list of arguments.** Each argument is quoted for the OS's shell (`'…'` for sh, `"…"` for cmd.exe only when needed), so the same code works on Windows. Commands, paths and titles written by the model aren't put on the command line; they go through standard input (`c=$(cat); exec sh -c "$c"` inside the container), because cmd.exe expands `%…%` even inside quotes. The work folder is made in the app and mounted by its absolute path (`C:\Users\…\作業\1:/work` on Windows).
4. **The document image is published.** The 砂場 workflow pushes the image to `ghcr.io/suru-lang/ohanashi-sandbox` on main (`:latest` and the tree hash of `砂場/`), so users don't need to build 1GB locally. The engine pulls it on first use, and the page says so first.

### SearXNG in a container

1. **Search works without setup.** Windows users can't easily set environment variables or write SearXNG's settings, so when nothing is set up and a container engine is available, the app runs SearXNG itself. It uses the same engine as the sandbox (see "Docker and Podman").
2. **The app doesn't wait for it.** The URL is decided at startup and the container is made in a background thread (pulling about 200MB the first time). Until SearXNG answers, a search fails with a notice and the model answers without it.
3. **Settings are written by the app.** `settings.yml` with `use_default_settings: true`, a random `secret_key`, `limiter: false` and the `json` format, in the `searxng` folder next to the database (the image's defaults refuse JSON with 403). An existing file isn't overwritten.
4. **Only this machine can reach it, over IPv4.** The port is published as `127.0.0.1:8888:8080`, and `GRANIAN_HOST=0.0.0.0` is set because the image listens on `::`, which fails where IPv6 is off (seen on WSL and some containers).
5. **The key in ⚙ is like the GitHub token.** It is kept in the first account's database (table `値`), read per request only when neither SearXNG nor `OLLAMA_API_KEY` is set, and `/api/search-key` answers only whether it is set.

### 起動.sh

1. **Restarting is done by a shell script.** A する app can't rebuild itself, so the outside `起動.sh` does `git pull`, `kumu 作る` and rerunning. It runs with `sh` on macOS and Linux.
2. **They talk through files.** The app only places the file `出力/制御/再起動` on `POST /api/restart`. `起動.sh` checks for it every 2 seconds. `起動.sh` writes its status to `出力/制御/状態`, and the app passes it to the page as `update` in `/api/info`.
3. **It stops only after building.** Only when the new app has been built does it stop the old one and run again. The downtime is a few seconds.
4. **The page knows it restarted by the time.** When `started` (the time it started running) in `/api/info` changes, the page reloads.

### GitHub

1. **The API is in suru-lang/github.** The parts that use GitHub's API were split out into [suru-lang/github](https://github.com/suru-lang/github) so other apps can use them. This app keeps only the model's tools and the permissions for the conversation's repositories.
2. **Repositories are narrowed by the token and the conversation.** Which repositories can be reached is first decided by the token's permissions (with a fine-grained token, only the chosen repositories). On top of that, the ones each conversation uses are added on the page while it runs. With only a list decided at startup, you'd have to restart every time (see "Adding any repository"). The server refuses, returning the reason to the model, when a tool targets a repository not in the conversation. English letters are case-insensitive.
3. **Read and Write per conversation and per repository.** Like Claude, you choose "read only" or "read and write" when adding a repository to a conversation. It is stored in the conversation table's `倉` column as JSON `[{"repo":…,"write":boolean}]` (added to earlier tables with `ALTER TABLE` at startup).
4. **Reading is done without asking.** Read tools run without confirmation on the page.
5. **Contents aren't saved.** Files and issues read are long, and the repository changes later, so they are only passed to the model. The page shows only one line about what was read, and that is saved with the answer.
6. **The token isn't shown.** The token is shown neither in the startup log nor on the page. `/api/info` returns only the name of the token's owner (`githubUser`).
7. **Writing is also done without asking.** Whether it may write without asking is decided by "read and write" when adding the repository. No mechanism asks "do it / don't" on the page for each write. The write tool `github_issue` is passed only when there is at least one read-and-write repository, and when it runs it checks again that the repository is read-and-write.
8. **One write tool.** Creating, editing, commenting on, closing and reopening issues are one tool, chosen with `action`. Many tools confuse small models.
9. **Issues aren't deleted.** There is no delete tool; closing (`not_planned`) is enough. On GitHub too, only a repository's admins can delete issues.
10. **What it wrote is marked.** "— ohanashi-ollama(model name) で書きました" ("written with ohanashi-ollama (model name)") is added to the end of bodies and comments it writes (unless already there). On GitHub it counts as written by the token's owner, so readers can tell what the model wrote.
11. **git runs on the server.** Clone, commit and push are done with the local git, not in the container. The token doesn't need to go into the container, and it works with images without git and containers without a network. Inside the container, the model only changes files and checks them.
12. **The token is passed only for that git run.** The token is written to a file in `作業/.鍵` (700), which the container can't see; the sh that runs git reads it, deletes it right away, and turns it into `http.extraHeader` (`Authorization: Basic …`) with environment variables like `GIT_CONFIG_COUNT`. It doesn't go into the command string (shown by `ps`), `.git/config`, or the remote URL.
13. **Push only to new branches.** `github_push` refuses to push to the repository's default branch (only the first commit of an empty repository can be pushed to the default branch), and doesn't `--force` (GitHub refuses pushes that aren't fast-forward). Branch names are only letters, digits and `- _ . /`, and are wrapped in `'…'` when passed to a command. GitHub refuses protected branches.
14. **A commit takes every change.** `github_push` commits everything with `git add -A`. If there are no changes and no unpushed commits, it doesn't push and says so. The repository's hooks don't run (`core.hooksPath=/dev/null`).
15. **The server does a git push from inside the container instead.** The container has no token, so when the model tries `git push` with `run`, it isn't run in the container; instead the server finds the clone in `/work` (whose remote is the conversation's repository) and does the same as `github_push`. The branch is the one in `git push origin branch`, or the current branch if none. The push goes to the conversation's repository URL, not the remote, so even if the remote is changed inside the container, the token isn't sent elsewhere. When the conversation has no repository, it doesn't run and returns how to use `github_clone` and `github_push` (because small models kept repeating `git push` even when given the tools).
16. **It warns when the model writes that it made a PR it didn't make.** If the answer contains "PR #", "Pull Request #", "/pull/" or "プルリクエスト" but `github_pr` didn't make a PR within that answer, a warning "⚠ … PR を作れていません" ("couldn't make the PR") is shown after the answer. Small models sometimes wrote that they made a PR without using the tool, or when the tool failed.
17. **Push warns the same way.** If the answer contains "push しました", "Pushed" and the like but `github_push` (or `git push` in `run`) didn't push within that answer, it warns "⚠ … push していません" ("didn't push").
18. **Tool traces from earlier answers aren't sent to the model.** Tool traces the page added to answers (blocks in `~~~~`, lines starting with "🐙 " or "📝 ", and tool mark lines) are removed when sending to the model next. When they were sent, the model started writing text of the same shape, like "🐙 … に push しました(…)", without using tools.
19. **Tools used are printed in the terminal.** Each time the model uses a tool, one line "[会話 number] 道具 name: arguments → head of the result" is printed in the terminal it was started from. You can check whether tools were really used, apart from the page.
20. **If the model writes "done" without using tools, it is asked again.** When the conversation has a GitHub repository and the model writes that it "did" a PR or push without using a tool even once, the model is asked again with "writing it does nothing; call github_push and github_pr", and continues the answer (the page shows "⚠ … 頼み直しています…", "asking again…"). Asking again is up to twice per answer (the item "Have the model check after a push or PR, and redo it if it failed" below), and if it still isn't done, the warnings of 16 and 17 are shown. With qwen3-coder-next, asking a few times got it to use the tools.
21. **What an earlier answer did isn't warned about when written again.** If `github_push` pushed or `github_pr` made a PR in an earlier answer (one the page marked with tool marks), neither a warning nor asking again happens when the model writes it again.
22. **It can clone again.** With `fresh: true`, `github_clone` moves an existing `/work/name` to `/work/name.old-time` and clones again. When `github_pr` is refused with "no history in common" (the branch's history isn't connected to the base), the model is told to clone again, move the changed files, and push to a new branch. A branch pushed from a folder made with `git init` in the container didn't connect to GitHub's main, so no PR could be made.
23. **It also asks again when the model writes a tool call as text.** If, without using a tool even once, the answer contains both a tool name (`github_push`, `write_file`, `run "…"` and so on) and something that looks like arguments (`repo=`, `path=` and so on), it asks again as in 20. The request adds "if you were only explaining, answer again without writing tool calls". This is because qwen3.6:35b wrote the steps as text, like "github_push repo=…, branch=…", instead of calling the tool.
24. **Have the model check after a push or PR, and redo it if it failed.** The results of `github_push` (and `git push` in `run`) and `github_pr` come with English instructions visible only to the model. On success: "before answering, check with `github_tree` (with the branch) and `github_issues` (with the PR number)"; on refusal: "read the error, fix it and call again; don't write that it's done". `git commit` in `run` gets "check with `git status` and `git log`". If the model still writes that a push or PR not done in this answer is "done", it asks again with "the tool results say it isn't done; check and call again" (the page shows "⚠ モデルが『できた』と書きましたが、…やり直すように頼んでいます…", "the model wrote 'done', but … asking it to redo…"). Asking again is up to twice per answer. This is because when a push or PR failed, qwen3.6:35b would write "done" anyway or stop, and asking again with "push with the github_push tool" worked.
25. **The server checks whether the branch written in the answer exists on GitHub.** If neither this answer nor an earlier one pushed, but the answer says "push した", "反映済み" ("reflected") and the like, things that look like branch names on the same line as "ブランチ", "branch" or "枝" (containing "/", not containing ".", and not a repository name) are compared with the list of branches of the read-and-write repositories (GitHub's API). If a branch is missing, the page shows "⚠ 答えにある枝 … は GitHub にありません(サーバーが確かめました)" ("the branch … in the answer isn't on GitHub (checked by the server)"), and the model is told that branch doesn't exist and asked to redo it. If GitHub couldn't be asked, it says nothing. This is because qwen3.6:35b wrote "checked with github_tree; branch … has been created on GitHub" without pushing or calling `github_tree`. "push した", "プッシュした", "push 済" and "反映済" were also added to the words that say it pushed.
26. **If the model still writes tool calls as text after being asked again, it says so.** If, after being asked twice, the model ends the answer having only written tool calls as text, the page shows "⚠ モデルは道具の呼び出しを文で書いただけで、道具は動いていません。答えにある実行結果やエラーは、モデルの作り話です" ("the model only wrote tool calls as text, and no tool ran; the results and errors in the answer were made up by the model"). This is because qwen3.6:35b, after writing "github_push repo=…, branch=…", went on to write a made-up error "fatal: The remote end hung up unexpectedly" and even guesses at its cause.

### Rules

1. **Rules are stored in the database.** The tables `決まり` (number, name, contents, default, created, updated) and `会話の決まり` (conversation, rule, order) were added to the conversation database. They sit in the same file as conversations and can be edited from the page. Rules could have been Markdown files in a `決まり/` folder, but this matches the current shape, which runs with just the executable and the database file. Rules you want to keep in a repository can be written in `OHANASHI.md`.
2. **Conversations refer to rules by number.** There are no copies, so editing a rule makes the conversations using it use the new contents from their next answer (as when editing `CLAUDE.md`). Earlier answers don't change. Deleting a rule also removes it from the conversations using it.
3. **Rules and instructions go into one system message, at the head.** When sending, "rules (in the order attached) → the repository's rules → the conversation's instructions (`# この会話の指示`) → memo" are made into one `system` message with headings. Some model templates don't read `system` messages after the first. Conversations without rules are sent the same text as before. Thread summaries also get the rules (not the repository's rules).
4. **The current instructions stay as they are.** Each conversation's instructions can be used as "instructions for this conversation only".
5. **One example is included.** When the rule table is first made, one rule, "コードを書くときの決まり" ("rules for writing code": match the current style, change only what was asked, run and check, ask if unsure, and so on), is added. It doesn't get the default mark, so users attach it to conversations themselves. So that it isn't added again after being deleted, the database's `user_version` is set to 1 once added.
6. **Length is limited.** Rules use the model's context every time they are sent, and Ollama's context (`num_ctx`) is often short, so one rule is up to 8000 characters. The page shows the total characters of the attached rules and warns over 6000.
7. **The repository's rule file is read in answers that use the sandbox or GitHub.** Only the work folder itself (`作業/conversation number/`) and the folders one level below it that have `.git` are looked at (no deeper search). The first of `OHANASHI.md` → `AGENTS.md` → `CLAUDE.md` is read, up to its first 4000 characters. If longer, it is cut, with "read the rest with cat /work/…/OHANASHI.md". The local sh reads it, so it can be read without a container.
8. **If found partway through an answer, it is passed at once.** After a sandbox tool is used, it searches again, and if different from before, a `system` message "作業フォルダのリポジトリに、次の決まりがあります" ("the repository in the work folder has these rules") is added after the tool result. This lets the model follow the rules even when cloning and changing happen in one answer. The sandbox guide also says "follow the rule file if there is one".
9. **Reading is announced in the thread's first answer.** Announcing every time would be noisy, so the file read is announced with `{"notice":…}` only when the thread has no answer yet, and when found partway through an answer.

### The listening address

1. **The default is 127.0.0.1.** Since it holds conversation records, by default it can be opened only from the same machine (suru-lang/suru#117). Before, する could only listen on 0.0.0.0, and the only way to close it was a firewall.
2. **Choose with `--listen`.** With `--listen 0.0.0.0`, other machines can open it. For IPv6, write it like `--listen ::1`. It is passed to the HTTP library 0.5.0's `「アドレス:ポート」 を … で WebSocket内の待受する`.

### The Ollama library

1. **The API is in suru-lang/ollama.** Talking with Ollama (streaming `/api/chat`, splitting the received lines into pieces, thoughts, tool calls, completion and errors, `/api/tags`, `/api/version`, the web search API) was split out into [suru-lang/ollama](https://github.com/suru-lang/ollama) so other apps can use it (#31). `Ollama.suru` is gone, and this app keeps only [詰替.suru](詰替.suru), which repacks from the conversation database's types.
2. **Messages to send are held in the library's type.** Messages added partway through an answer (the assistant message that called tools, tool results, asking again, the repository's rules read again) are also made as `Ollama発言`, not JSON.
3. **This app runs the tool loop.** The limit on tool rounds, `{"running"}` and `{"tool"}` to the page, and asking again are tied to the sandbox and the page, so they stay in `本体.suru` rather than the library.
4. **Failure messages are the library's.** When Ollama returns `{"error":…}`, "Ollama: model 'x' not found", and when it can't connect, "…/api/chat に聞けませんでした: …" ("couldn't ask …/api/chat: …"), are the same text as before. The 502 text when the model list couldn't be fetched uses the library's text as it is. When the web search key is wrong, it is now "Ollama に断られました(401: …)。鍵を確かめてください" ("refused by Ollama (401: …); check the key").

### Attachments

1. **Images and documents go in the table `添付`.** What is attached to a question is stored per message in the table `添付` (kind, name, MIME, contents, text, page count). Deleting a message, thread or conversation deletes them too (`ON DELETE CASCADE`). It fits in the database's single file, so copying it carries everything.
2. **Images are stored as base64 strings.** Ollama's `images` are base64 strings, so to avoid re-encoding on every send, the received base64 goes into `中身` as it is (about a third larger than the bytes). It is decoded only when shown with `GET /api/attachments/number`.
3. **The page shrinks images and unifies their format.** Images are made JPEG (PNG if transparent), up to 1600px on the long side, before sending. The database doesn't get heavy, and formats Ollama may not read, like HEIC and WebP, are unified. The server accepts only PNG and JPEG, and checks that the base64 can be read.
4. **The page extracts the text of PDFs.** pdf.js is placed in `画面/外/pdfjs/` and loaded the first time a PDF is attached (without connecting to a CDN, so it works locally). `cmaps/` is included for Japanese PDFs. The server needs no poppler or the like. The original PDF isn't stored, only the extracted text and the page count.
5. **Documents go before the question when sent to the model.** They are wrapped in `<file name="報告.pdf">…</file>` and placed before the question. The conversation database's `内容` keeps only the question a person wrote, so search snippets and thread titles aren't filled with PDF text (a question sent with only attachments and nothing written takes the first attachment's name as the title). `"`, `<` and `>` are removed from names.
6. **Lists carry only the catalog.** Messages in a thread's contents carry only the catalog of attachments (number, kind, name, page count, character count); image contents are read only when sending to the model.
7. **Sizes have limits.** Up to 8 images per question, each up to 14 million base64 characters (about 10MB originally), attached text up to 100,000 characters in total, and request bodies up to 30MB. The page refuses beforehand too.
8. **Images are sent with the Ollama library.** `Ollama画像追加する` of suru-lang/ollama 0.2.0 adds `images` to the message.
9. **The page turns pages without text into images.** pdf.js draws the page (1600px on the long side, JPEG on white) and sends it as an ordinary image attachment. The server is unchanged. For a page turned into an image, the inside of `<file>` becomes "(このページは画像で添えます)" ("this page is attached as an image"). The mark is set from the start, and beyond the limit (8 together with images), pages are turned into images from the first. Choosing pages that have text to turn into images isn't possible yet.
10. **Whether a model can read images is asked with Ollama's `/api/show`.** If `capabilities` lacks `vision`, the model is taken as unable to read them. It asks each time `/api/models` is opened and each time an answer is made. When making an answer, it uses the capabilities in the model book if there, and asks otherwise. With older Ollama without `capabilities`, or when it couldn't ask, it doesn't stop.
11. **Images aren't sent to models that can't read them.** If the last question has images, the server also refuses before sending to Ollama. Images from earlier questions are removed, and "(画像: 猫.jpg)" ("image: cat.jpg") is written before the contents (so the model knows there was an image). When switching to a model that can't read images in a thread with earlier images, the page warns "前の画像は読まれません" ("earlier images won't be read").

### Modes

1. **Modes are per conversation.** `モード` (`会話` "chat" or `コーディング` "coding") was added to the table `会話` in the conversation database. Threads use the conversation's mode. The page remembers the mode chosen last for new conversations.
2. **Rules get a scene.** `場面` was added to the table `決まり`, with "いつも" ("always", the earlier "default"), "会話", "コーディング", and "" (attached by hand). The API's `"default"` remains, and `"default":true` is the same as "いつも".
3. **Changing the mode re-attaches the scene's rules.** The rules for the old mode's scene are removed and the rules for the new mode's scene are attached. Rules attached by hand and "いつも" rules stay. You can remove them by hand after re-attaching.
4. **The example rule goes to the coding scene.** If "コードを書くときの決まり" hasn't been changed, its scene becomes "コーディング" (`user_version` 2).
5. **Coding mode always reads the repository's rules.** Even in answers that don't use the sandbox or GitHub, `OHANASHI.md` and the like in the work folder are read. Switching to coding mode turns on "💻 砂場" on the page (when available).

### Model book

1. **The book is in the same file as the conversation database.** The table `モデル帳` (name, digest, size, family, parameters, quantization, context length, capabilities, features, scores, cautions, researcher, research time, failures, manual edits) and a status table for the research, `モデル調べ` (one row), were added. Models gone from Ollama are removed from the book too.
2. **Startup doesn't wait.** Once connected to Ollama, a separate thread asks `/api/tags` and `/api/show`, updates the book, and researches. Models with the same `digest` aren't asked again; changed models are marked to be researched again. Between threads, the database table separates the status (only one researcher, by `走` in the table's one row). Restarting resets `走`.
3. **Research only happens with web search.** Without SearXNG or an Ollama API key, only size and capabilities are recorded (you can write by hand on the page). The search words are "name LLM" and "family parameters benchmark coding", passing the first four of each. Model names are sent to web search.
4. **The answer's shape is set with Ollama's `format`.** A JSON Schema of `{"summary","scores":{"coding","chat","japanese","reasoning"},"notes"}` is passed, with temperature 0. JSON is read even with text or ``` around it; an answer whose scores aren't 0–5 or whose features are empty counts as a failure and is asked again once.
5. **How the researcher is chosen.** In the order `--research-model` → the model that researched before → the model of recent conversations → the largest model that can use tools → the largest model. With `--research-max-size`, larger models aren't chosen (except a named model).
6. **If weak, research again once.** If the researcher is under 7B or half or more failed, the researched models are researched again with the largest model that can use tools and has at least twice the parameters. Researching again happens only once.
7. **Research again only when the digest changes or when asked.** "調べ直す" ("research again") is `POST /api/models/research`. Models edited by hand aren't researched again.
8. **Recommendations only when making a conversation.** From models with scores, it chooses in the order of the mode's score (for coding, from those that can use tools, or from all if none), Japanese score, and smallness. Without scores, the largest model (for coding, one that can use tools). The page uses only recommendations with scores; otherwise it uses the model chosen before. After a conversation is made, the model isn't changed on its own.
9. **`keep_alive` and timeouts aren't set.** suru-lang/ollama 0.2.0 doesn't have them, so each research loads the model with Ollama's defaults. Switching to a large model can slow other answers meanwhile.

### Files in the work folder

1. **The app does the counting.** It walks the work folder with 「ファイル」 (`opendir` and `stat`, no sh or `find`, so it works on Windows too) and reads the paths, sizes and modification times of files. Symbolic links (whose real path differs) are skipped, because a link made in the container could point at other local files. The list can be shown without a container (even after the conversation is deleted). `.git` and `.文書`, the draft folder of `make_document`, aren't included. Folders with `.git` (made by `github_clone`) have many files, so only the folder name is shown. Up to 500.
2. **New files are found by comparing the lists before and after the answer.** In answers that use the sandbox, the list is read before starting and again at the end, and files that are new or changed in size or time are sent to the page as `{"files":…}`. They are found the same way whether made with `run`, `write_file` or `make_document`.
3. **Links are saved with the answer and not sent to the model.** When the page receives `files`, it adds lines "📄 [name](path)(size)" to the end of the answer and saves them. As with tool traces, lines starting with "📄 " are removed when sending to the model next.
4. **Serving uses suru-lang/http's `前置付配信する`.** Only the inside of that conversation's work folder is served. "..", ".", "\", `%00` and symbolic links pointing outside the folder are 403, and names starting with "." are 404.
5. **Downloading is the default.** `Content-Disposition: attachment` is added. Only PDFs and images (PNG, JPEG, GIF, WebP) are made `inline` with `?view=1` to open in the browser. So that HTML or SVG written by the model doesn't run scripts on the same origin as this page, `X-Content-Type-Options: nosniff` and (except for PDF) `Content-Security-Policy: sandbox` are added too. The `Content-Type` of docx, xlsx and pptx is held by the app.

### Making documents

1. **Documents are made in the sandbox.** The server has no pandoc or the like; it writes the Markdown to `/work/.文書/元.md` in the container and converts it with `/opt/ohanashi/文書.py` in the container. It keeps the local machine clean and doesn't run what the model wrote locally.
2. **One tool; the model only writes Markdown.** `make_document` (`format`: `pdf`, `docx`, `xlsx` or `pptx`, `path`, `markdown`, `title`). Even a small model can make documents without writing python-docx code. If `path` is omitted, it is `出力/title.extension`. Paths outside `/work` and names starting with "." are refused. The result is "📄 出力/報告.pdf を作りました(3 ページ・48KB)" ("made 出力/報告.pdf (3 pages, 48KB)").
3. **docx uses pandoc's defaults; PDF is pandoc → HTML → WeasyPrint.** Japanese fonts and CSS ([砂場/文書.css](砂場/文書.css): A4, table borders, page numbers) can be used. LaTeX and LibreOffice are large, so they aren't installed.
4. **Whether an image can make documents is seen from the image's label.** `砂場/Dockerfile` has `LABEL ohanashi.documents="1"`, checked at startup with `docker image inspect`. With the label, `make_document` is passed, and the guide says "use make_document when asked for Word or PDF". Without `--sandbox-image`, `ohanashi-sandbox` is used if it exists, otherwise the published image, which counts as able to make documents even before it is pulled.
5. **Versions are pinned.** The base image is `python:3.12-slim-bookworm`, and the versions of pip packages (WeasyPrint 62.3 with the matching pydyf 0.11.0 and so on) are written. pandoc and fonts are Debian bookworm's.
6. **If the model only writes that it made a file, it is asked again once.** If the answer contains "作成しました", "作りました" ("made"), "ダウンロード" ("download") and the like along with names like `.docx` or `.pdf`, but no file appeared in the work folder within that answer, it is asked to make it with the tool, as with GitHub pushes and PRs. If it still doesn't, "⚠ ファイルはできていません" ("no file was made") is shown. Files made in earlier answers (names in "📄 " lines) aren't warned about when written again.
7. **Made files aren't attachments.** Being in the work folder is enough, so they aren't added to the conversation's attachments (images and PDFs given to the model to read). To have the model read one, download it and attach it with 📎.
8. **Excel and PowerPoint from Markdown too.** Instead of adding tools, `xlsx` and `pptx` were added to `format`. The Markdown is read as pandoc's JSON tree; xlsx is made with openpyxl and pptx with python-pptx. Excel takes only the tables as sheets (refusing if there are none), and PowerPoint is split into slides at headings. Elaborate files are still made by writing python with `run`.
9. **What looks like a number becomes a number.** In Excel, `1,200`, `-3.5`, `12%` and `¥980` become numbers (with thousands-separator, percent or yen formats), and cells starting with "=" become formulas. Numbers like `090-1234` and dates stay text.

### Notifications

1. **Done on the page alone.** The page knows the end of an answer from `{"done":true}` (with fetch, the end of the stream), so it notifies at the end of `答えてもらう()`. The server is unchanged.
2. **Notify only when not looking.** Only when the tab is hidden (`document.hidden`) or the window has no focus. No notification when you pressed "止める" ("stop") yourself.
3. **The tab title mark is always on.** If an answer finishes while you aren't looking, "✅ " ("⚠️ " on failure) is added to the head of the tab title and removed when you look at the tab. It needs no browser permission and also works when opened over http from another machine.
4. **Notifications only when turned on in ⚙.** Checking "🔔 見ていない間に答えが終わったら通知する" ("notify when an answer finishes while I'm not looking") asks the browser for permission (Safari and others can only ask on a click). It is off by default so a permission window doesn't pop up out of nowhere. It is stored in localStorage as a setting of this browser, not per conversation.
5. **The notification's contents.** The title is the thread's title, and the body is the head of the answer without progress (up to 100 characters, without Markdown symbols). A failure is "失敗しました: …" ("failed: …"). `tag` is per thread, so notifications from the same thread merge into one. Clicking returns to that tab and opens that thread. Looking at the tab closes the notifications shown. Making the contents is collected in `画面/通知.js` and checked with `node 道具/通知試験.js`.
6. **Notifications only in secure places.** Browser notifications work only when opened on localhost or https. When opened from another machine at `http://192.168.…`, the ⚙ checkbox is disabled and the reason is shown. No sound is played; the OS's notification sound is left to do that.
7. **Closed tabs get nothing.** Delivering to a closed tab needs a Service Worker and Web Push, plus https, keys, and server changes, so it isn't done for now.

### https

1. **TLS is left to Tailscale Serve.** The http library's HTTPS is client only; there is no server TLS. Sockets of する's 「通信」 aren't OS fds, so making server TLS would need work in both the core and the http library. Opening from other machines is mostly done with Tailscale, so Tailscale Serve, which prepares and renews certificates, sits in front (#75, #76).
2. **Origin can be http or https.** Tailscale Serve passes the Host as it is, so when opened over https, `Origin` is `https://` + Host. If `Origin` is `http://` + Host or `https://` + Host, it is accepted; other sites are refused as before.
3. **WebSocket comes from the page's URL.** The page makes the WebSocket URL by changing `http` in `location.href` to `ws`, so opening over https gives `wss://`.

### Suru 0.9.1

1. **Suru 0.9.1 or later is required.** The libraries it uses, http 0.7.0 and sqlite 0.4.0, write their C functions with 「以下は外部の入出力動作です … 以上です」, which Suru 0.9.1 introduced. A `kumu` older than that can't build them.
2. **The app has no C functions.** The `system` used by the sandbox was replaced with the standard 「プロセス」 (see "Sandbox"). Only the libraries call C functions.

### Suru 0.13

1. **Suru 0.13.0 or later is required.** JSON objects are written one member per line with 【JSON物】, and one-element lists with `X だけ`, both new in Suru 0.13.0. The http library is now 0.10.0.
2. **The code passes the new lint rules.** `kumu 点検` of Suru 0.13 warns about lines wider than 200, 5 nested parentheses, an anonymous function inside another, and names with 「して」 inside (suru-lang/suru#250). Long lines continue on a deeper-indented line, deep parts get names with 「ただし」 or 【JSON物】, and `移して複製する` became `退避複製する`.
3. **The sandbox uses 「プロセス」's 実行結果.** 「プロセス」 has its own record `実行結果` with the same fields, and defining it again in 砂場.suru is now an error, so 砂場.suru uses that one.

### Web tools

1. **Models that can use tools search on their own.** So that the model can look things up while it plans, as many times as it needs and with words it chooses, the search is a tool (`web_search`) in the same flow as the sandbox and GitHub tools. It is given when web search is available and the model's capabilities (the model notebook, or else Ollama's `/api/show`) include `tools`. When that isn't known, it isn't given, since some models refuse requests with tools. The "🌐 ウェブ" button still searches the last question first, also for models that can't use tools.
2. **It is given even without the button.** The user configured SearXNG or the Ollama key, and the model searches only when needed, so the tools are always given then. Instructions (system) right before the question ask it to search when it plans or isn't sure, and to cite pages as `[title](URL)`. `--no-web-tools` turns this off.
3. **Pages are read directly, with only the text passed on.** `web_fetch` GETs the page from this machine (10 seconds to connect, 20 seconds per receive, up to 3 redirects, each checked again). For HTML it drops `script`, `style`, `head` and comments, removes tags, breaks lines at blocks such as `p`, `li` and `h1`, and restores common character references. It passes the title, URL and up to 6000 characters of text (and the total length when cut). Pages that aren't text (images, PDF) are refused.
4. **It doesn't read this PC or the local network.** So that instructions written on a page can't make it read the local Ollama or other machines, it refuses anything but http and https, localhost, `.localhost`, `.local`, `.internal`, `.lan`, `.home.arpa`, `.ts.net`, names without a dot, IPv4 addresses for this machine and private networks (0.x, 10.x, 127.x, 169.254.x, 172.16–31.x, 192.168.x, 100.64–127.x, 224 and above), numbers that aren't four parts, IPv6 addresses, and URLs with a user name. Names are not resolved first, so a public name that points to a local address is not caught.
5. **Search results and pages become sources.** The tool's result for the page has `sources`, and the page adds them to the numbered "出典" ("Sources") list at the end of the answer (the same URL once). Since several searches are numbered separately, the model is asked to cite with links rather than numbers. The 🔍 and 🌐 lines left in the answer are not sent to the model with the next question, like the 🐙 lines.

### Waiting status

1. **Show the stage and the seconds under the answer.** Until the first character arrives, Ollama sends nothing, so the page could not tell "working" from "stuck". While waiting, a line under the answer shows the stage and the seconds: "⏳ waiting for Ollama", "📦 loading the model", "⏳ Ollama is reading the text sent", "💭 thinking … N tokens", "✍ answering … N tokens · N tokens/s", "🌐 searching the web", "🔧 running a tool". When the stage changed, the total seconds follow in parentheses. The line disappears when the answer ends.
2. **Loading is told by `/api/ps`.** While waiting (and while searching the web), the page asks `GET /api/status` every 3 seconds. The server asks Ollama's `/api/ps` (suru-lang/ollama 0.3.0's `Ollama読込モデル群取得する`). `/api/ps` lists only models that finished loading, so if the conversation's model (or `MODEL:latest`) is not there, the page shows "loading the model". If it is there, the wait is Ollama reading the text sent; if less than all of the model is on the GPU, the GPU share is shown too (the rest on the CPU is slow). If Ollama can't be reached, "⚠ can't reach Ollama (reason)" is shown.
3. **The server's WebSocket thread is not involved.** `/api/status` is an ordinary route. WebSocket connections each run in their own thread, so it can be answered while an answer is streaming.
4. **Tokens are counted on the page.** Ollama sends one token per line, so the page counts `{"content"}` and `{"thinking"}` messages as tokens. The exact count still comes from `{"stats"}` at the end.
5. **Nothing stops on its own.** A big model can take more than a minute to load, so there is no timeout. Stopping is left to the "止める" ("stop") button.

### Context length

1. **The length used is the conversation's setting or Ollama's default.** A `文脈` column (0 is the default) was added to conversations, and when it isn't 0 it is sent in `options.num_ctx`. When it is 0 it isn't sent, and Ollama's default length (4096; match it with `--ollama-context` or `OLLAMA_CONTEXT_LENGTH`) is assumed. When `num_ctx` changes Ollama reloads the model, and longer contexts use more memory, so by default it isn't sent.
2. **The choices go up to the model's limit.** ⚙ lists powers of two from 2048 to 131072 and the model notebook's context length (`〜.context_length` from `/api/show`), up to that limit. The server clamps the value to between 512 and 1048576.
3. **The amount before sending is estimated from the characters.** Ollama has no API to count tokens, so ASCII letters and digits count as one token per 3.5 characters, other characters as one token each, and each image as 768 (the server's `詰替.suru` and the page's `画面/文脈.js` count the same way). The server counts the instructions (including rules and the memo) and the thread's messages; the page counts the question being written and the attachments.
4. **It is corrected with the real numbers of the previous answer.** At the end of an answer, the number Ollama counted (`prompt_eval_count`) and the estimate of the messages sent then are stored in the thread (the `送語数` and `送推定` columns). The difference, for the tool definitions and the usage guidance added on each answer that the estimate doesn't include, is added to the next estimate.
5. **You can send even when it is over.** The meter changes color over 75% and says earlier messages won't be read over 100%, but it doesn't stop sending (it is an estimate and can be off, and sometimes it is fine that earlier messages aren't read).
6. **After sending, "nearly full" is what counts.** Ollama drops the earlier messages that don't fit before counting, so the number sent never exceeds the context length. At 95% or more, messages are taken to have been dropped. If the model's limit is larger than the current length, the warning also shows "📏 文脈を長くする" ("make the context longer").

### Login

1. **Per-person accounts.** So that a family or others can share one server, it uses per-person accounts rather than one shared password or the Tailscale identity. It protects the same way behind Tailscale Serve and with `--listen 0.0.0.0`.
2. **A separate log file per person.** The first person's conversations stay in the `--db` file as before; other people's conversations go in separate files such as `ohanashi.利用者2.db`. That way no route reading conversations has to be changed one by one to keep people from reading each other's. The account and login tables and the model notebook are in the `--db` file and shared. The sandbox's work folder is `作業/利用者2/CONVERSATION_NUMBER`, and the container name is `ohanashi-PORT-u2-CONVERSATION_NUMBER`. Account numbers are never reused (AUTOINCREMENT), so a new person never reads a deleted person's file.
3. **The first account needs the key from the terminal.** So that whoever opens the page first doesn't become the administrator instead of the person who started it, while there is no one yet each start makes a random 12-character setup key and prints it in the terminal, and the first account can be created only with it.
4. **Only password hashes are stored.** A salt (16 random bytes) and the PBKDF2-HMAC-SHA256 hash are stored as `pbkdf2_sha256$ITERATIONS$SALT$HASH`. HMAC written in する is slow, so it iterates 1000 times (about 0.5 seconds per login). The count is stored too, so it can be raised later. A wrong name or password, or a wrong setup key, is answered after waiting 1 second.
5. **Logins are passed in a cookie.** 32 random bytes go in an `HttpOnly`, `SameSite=Lax` cookie (also `Secure` when opened over https), and only the SHA-256 hash is stored. It expires after 30 days. WebSocket checks the cookie at the first handshake too. Requests from other sites are refused by Origin as before.
6. **Things only the administrator can use.** There is one GitHub token per server, and giving it to others would let anyone write with it. So the GitHub tools, restarting, and editing and re-researching the model notebook are for the administrator only. Other people's `/api/info` has `"github":false` and `"restart":false`.
7. **The page's files can be read without logging in.** To serve `入口.html`, everything other than `/api/` and `/ws` can be read without logging in (the page's files contain no conversations). The page moves to `入口.html` when it gets a 401.

### Export

1. **Made on the server.** Exports are made by `GET …/export`, and the page only opens that route. You can export with `curl` and so on without opening the page.
2. **Progress is split the same way as the page.** Everything up to the last line starting with the tool mark (the invisible character U+2063 and "道具:") in an answer is progress (the same as `途中を分ける` in `画面/書式.js`). Answers from earlier versions without the mark are written whole as the answer.
3. **Markdown is for reading, JSON is for keeping.** Markdown has only the names of the rules and of the attachments. JSON has the contents of the rules and all the conversation's settings. Neither includes the contents of attachments (images, extracted text), as they are large (read them from `/api/attachments/NUMBER`).
4. **The JSON format has a name and version.** So it can be imported later, it carries `"format":"ohanashi-export"` and `"version":1`. The conversation has the same shape as `GET /api/conversations/NUMBER`, except that `"threads"` is a list of thread contents (with messages).
5. **Threads in creation order.** The list is ordered by most recent activity, but exports list threads in creation order so they read naturally.
6. **The file name comes from the title.** Characters that can't be used in file names (`/ \ : * ? " < > |`, newlines and tabs) become "_", and it is cut to 80 characters. Without a title it is "会話". For a single thread it is "conversation title - thread title".

### Memory

1. **Stored in the same database as the conversations.** A `記憶` table (number, content, the conversation it was learned in, time) and a `値` table holding whether memory is on were added. Numbers use `AUTOINCREMENT` and are not reused after deletion (so that a model calling `forget` with an old number doesn't delete another memory). When the database is per person, memory is per person too.
2. **Added to the end of the instructions.** After the rules, the conversation's instructions and the memo, a "# 覚えていること" heading and "- [number] text" items are added. The number is for `forget`. To keep it from growing too long, it takes the newest up to 4000 characters (older ones are left out of the instructions but not deleted). It is counted in the context length estimate too.
3. **The tools go only to models that can use tools.** Only when memory is on and the model can use tools does it get `remember`, `forget` and guidance on using them. Models that can't use tools still read the memories.
4. **The same text is kept once.** Remembering the same text again returns the earlier number. Up to 200 are kept; when full it refuses and asks for unneeded ones to be deleted.
5. **Remembered without confirming.** What was remembered is shown in the answer as "🗂 覚えました: …" and can be edited under ⚙, so there is no confirmation before remembering.

### Documents

1. **Vectors are one byte per number.** Each embedding is scaled to length 1, and each number is stored as one byte (-127 to 127, plus 128) in a SQLite BLOB, since suru can't turn decimals into bytes directly and this keeps the file small (768 bytes for `nomic-embed-text`). The rounding barely changes which pieces come out on top.
2. **Searched with a plain loop in suru.** Every piece of the attached collections is compared with the question by the inner product (the cosine similarity, as the lengths are 1). Thousands of pieces take well under a second, so there is no vector index yet.
3. **The model is chosen per collection.** Vectors from different models can't be compared, so each collection keeps the embedding model it was made with, and the question is embedded with each collection's model.
4. **Pieces don't cross pages.** PDFs are cut page by page so each piece can be cited with its page.
5. **Tools for models that can use them, otherwise added before the question.** The same split as web search: a model with tools decides what to search for; a model without them gets the five closest pieces.
6. **Per person.** Collections live in the same database as the conversations, so each person has their own.

### MCP

1. **Written inside this repository.** The MCP client is in [MCP.suru](MCP.suru). If it's wanted elsewhere, it will move into a library (`suru-lang/mcp`), like GitHub and Ollama.
2. **Streamable HTTP only.** Answers are read as JSON or SSE. stdio servers mean running processes locally, which needs the same care as the sandbox, so they aren't connected yet.
3. **Connected per answer.** At the start of an answer it runs `initialize` through `tools/list`, and reuses the received `Mcp-Session-Id` for `tools/call` within that answer. Nothing is kept across answers.
4. **Admins add servers.** Servers are stored in the shared database, not per person, and only admins add, change or delete them. Each person chooses which to use per conversation. Tokens are never returned, to the page or the API.
5. **Read-only is decided by the server's marks.** A read-only server gives only the tools marked `readOnlyHint`. Tools without the mark might change things, so they aren't given. This is the same idea as "read/write" for GitHub repositories.
6. **The rest of `tools/list` (`nextCursor`) isn't read.** Only the tools on the first page are given, since fewer tools are better for the model.

### Voice

1. **Built only from browser features.** Voice input uses `SpeechRecognition` and reading aloud `speechSynthesis`; the server is unchanged. Local speech models (whisper and the like) are big to install, so they aren't used yet.
2. **Say where the voice goes.** Chrome's voice input sends audio to Google, so the usage section says so in bold. Everything else in ohanashi runs locally, and this is the one thing that leaves.
3. **Voice is only written into the input, not sent.** So that mishearings can be fixed before sending.
4. **Reading aloud is passed in short pieces.** Some browsers stop partway through a long text, so it's grouped at sentence breaks into pieces of up to 200 characters, read in order.

### Updating from Releases

1. **Windows installs update from ⚙.** People who used the installer have neither `git` nor `起動.sh`, so the app checks GitHub Releases' `releases/latest` and shows a new version in ⚙. Running with `起動.sh` works as before.
2. **Releases are made from tags.** Pushing a tag starting with `v` (like `v0.2.0`) makes the Windows workflow create a GitHub Release with the zip and `ohanashi-setup-0.2.0.exe`. It stops if `アプリ版` in `更新.suru` or `版` in `組.suru` doesn't match the tag, so bump both before tagging.
3. **The installer does the reinstall.** A running exe can't overwrite itself, so the app downloads the installer to `%TEMP%` (with Windows' `curl.exe`), starts it without waiting with `/VERYSILENT /CLOSEAPPLICATIONS /FORCECLOSEAPPLICATIONS /relaunch=1`, and ends itself 2 seconds later. The installer closes the app before installing and, with `/relaunch=1`, starts it again with the shortcut's arguments (without `--open`). Ollama and Podman are already installed, so nothing else is downloaded.
4. **Versions are compared as numbers.** After dropping `v` and anything from `-`, they're split at `.` and compared as numbers from the front (`0.10.0` is newer than `0.9.3`).
5. **Admin only.** Like `/api/restart`, `/api/update` is for the first account only. It's checked when the page starts and once a day, well under GitHub's API limit (60 an hour).

### Cloud

1. **Off by default.** Cloud APIs are used only when an admin adds a provider. ohanashi assumes it runs locally, so nothing leaves the machine until one is added.
2. **Providers are added by admins.** Providers are kept in the shared database, and only admins can add, change or delete them. Keys are never returned to the page or the API. This is the same approach as MCP servers.
3. **Model names carry ☁ and the provider.** They take the form `☁PROVIDER/MODEL` and are stored as-is in the conversation's model column. Model names can contain `/` (`org/model`), so provider names can't, and the name is split at the first `/`.
4. **The Ollama library's request is reused.** The part that turns a conversation into a request ([詰替.suru](詰替.suru)) is unchanged; only turning it into the `/chat/completions` form and turning the streamed answer (SSE) into Ollama notifications are written in [雲.suru](雲.suru). Tool-call ids (`call_1` and so on) are numbered here.
5. **Only the temperature is passed.** Ollama settings such as `num_ctx` aren't passed. The context-length meter estimates ☁ models with Ollama's default length too.
6. **Capabilities are assumed to include tools and images.** OpenAI-compatible APIs have no capability list like `/api/show`, so ☁ models are always treated as able to use tools and images. With a model that can't, the provider's error is shown as-is. They aren't researched in the model book either.
7. **Ollama's OpenAI-compatible routes aren't used.** The local Ollama is still spoken to with `/api/chat` through the library ([suru-lang/ollama](https://github.com/suru-lang/ollama)).

### Cost meter

1. **Prices are typed in by an admin.** OpenAI-compatible APIs don't tell the price, and prices change, so they aren't built in. The cost is computed from the `usage` tokens the provider returns.
2. **The budget is per provider per month.** Months are counted in the local time of the machine running ohanashi. Weekly and 5-hour windows are in "Roles and budget windows"; budgets per person are left for later.
3. **The check is before the answer.** An answer that starts under the budget is finished even if it goes over, so one answer can go past the budget a little.
4. **Usage is kept in the shared database.** The table `雲使用` holds the tokens per provider and month; deleting a provider leaves its rows.

### Worker model (delegate_task)

1. **The worker doesn't see the conversation.** It gets only the task card the planner writes and the files the server reads, so the card has to stand on its own. This keeps the worker's context small, which matters for small local models.
2. **The server checks the result, not the worker.** After the worker stops, the server runs the check command and `git diff` without a model, and the planner reviews those. The worker's own note is passed along but not trusted.
3. **The worker loop is a nested loop in the server.** It reuses the routing of ☁ and Ollama models, the sandbox tools and the cost meter. The worker's text is not streamed to the page; only its tool calls are shown.
4. **Workers are chosen per conversation.** They are stored in the user's database (table `委任設定`). The reviewer and switching by budget are in "Roles and budget windows"; choosing a worker per task is left for later.
5. **Limits are fixed numbers.** 24,000 characters of files, 15 tool calls by default (at most 30), 300 seconds for the check, and 2,000 / 6,000 / 1,500 characters of output, diff and note returned to the planner.

### Roles and budget windows

1. **Each role is a list of candidates.** The worker, the reviewer and the planner's fallback are each an ordered list of models, stored per conversation. The first one under all its budgets is used; models that aren't ☁ always are.
2. **Switching happens only at boundaries.** The planner is chosen when an answer starts, and the worker and the reviewer when a task card is handed over. A model is never switched in the middle of an answer or a task.
3. **Windows are rolling.** "Past 7 days" and "past 5 hours" are counted from now, from a log of each answer (table `雲記録`, kept for 8 days). They don't follow a provider's own reset times.
4. **The reviewer only reads.** It gets the card, the check result and the diff, no tools and not the conversation, and is asked for JSON `{"ok":…,"notes":…}`. If the answer isn't JSON, its text is passed to the planner as it is. The reviewer doesn't block anything; the planner decides.
5. **Escalation is left to the planner.** When the check fails, the planner sees it and can hand the task again or do it itself. Moving to a stronger worker automatically after failures is left for later.

### Savings

1. **Savings are counted against the planner's model.** When work is done by a model other than the conversation's ☁ model (the worker, the reviewer, or the planner's fallback), its tokens are priced at the conversation's model and at the model that did it. The difference is the saving. Ollama models cost 0.
2. **Only when there is a ☁ model to compare with.** If the conversation's model is an Ollama model, nothing is recorded, because nothing would have been paid.
3. **It is an estimate.** A different model would have used a different number of tokens, so the same tokens are priced twice. The page says so.
4. **Records go in each user's database** (table `節約`), next to the conversations, so each person sees only their own savings. They are summed for the month (by the machine's local time) and for each of the past 30 days.

### Adding any repository

1. **No list at startup.** `--github-repos`, which limited the repositories that could be added to conversations, was removed. Any `owner/NAME` can be added under ⚙ on the page while it runs. What can actually be read or written is decided by the token's permissions (with a fine-grained token, only the chosen repositories).
2. **Old startup commands still work.** If `--github-repos` is given, it is skipped together with its value, so shortcuts and scripts that had it keep starting.
3. **GitHub is always on.** Without a token, public repositories can be read (up to 60 times an hour), so 🐙 is usable even when neither a token nor a list is given.
4. **Read and Write stay per conversation.** As before, each repository is added as "読むだけ" (read only) or "読み書き" (read-write). Read-write repositories are written without asking; read-only ones are never written.

### Context length that follows the model

1. **-1 means "the model's limit".** The conversation's `文脈` column takes -1 besides 0 (Ollama's default) and a length. When sending, -1 is replaced by the model's context length in the model notebook (from Ollama's `/api/show`), and that is sent as `num_ctx`. If the limit is unknown, it falls back to Ollama's default and `num_ctx` isn't sent.
2. **Resolved each time it is sent.** The stored value stays -1, so switching models at the top right changes the length from the next answer, and `/api/threads/NUMBER/context` returns the new model's limit as `limit` (with `"set":-1`), so the meter's maximum changes right away.
3. **Not the default.** A long context uses more memory and makes answers start later, and models with 128K limits are common, so it is only used when chosen in ⚙.

### Claude Code over MCP

1. **Claude Code calls ohanashi, not the other way.** A Claude subscription's login may only be used in Anthropic's own apps ("Authentication and credential use" in [Claude Code's legal and compliance page](https://code.claude.com/docs/en/legal-and-compliance)), so ohanashi never uses it. Instead the official Claude Code calls ohanashi's MCP tool, and the worker on Ollama does the work.
2. **A key per person and conversation.** `/mcp` doesn't use the login cookie. The `Authorization: Bearer` key decides the account and the conversation, and with them the worker, the reviewer and the sandbox. Only the key's SHA-256 is stored (table `窓鍵` in the shared database), and the key is shown once.
3. **Stateless, JSON only.** The server answers `initialize`, `tools/list`, `tools/call` and `ping` with JSON, and `202` to notifications. It doesn't use `Mcp-Session-Id` or send a stream, so `GET` gets `405`.
4. **Same folder for both.** The worker works in the conversation's work folder (`/work` in the sandbox), so Claude Code is started in that folder too. Nothing is copied back, and the diff in the result is what already changed.
5. **No savings are recorded.** ohanashi doesn't know Claude Code's usage, so the savings meter isn't used. It is measured from Claude Code's own records instead (next item).
6. **Measured from both sides' records.** ohanashi records each delegated task (table `委任記録` in your own database). `道具/委任集計.py` adds up Claude Code's tokens per session from its `.jsonl` records (each answer once, including subagents), weighted by the ratio of API prices (input 1, cache write 1.25, cache read 0.1, output 5) as a stand-in for the subscription's limits, whose exact counting isn't published. It compares the usage per prompt of sessions with and without `delegate_task`. `/usage` alone depends too much on how much work was done that week.

### Notes from the question

1. **Small rules, computed by the app.** Each rule in [補足.suru](補足.suru) takes the latest question and the user's local time, and returns lines like `明日 = 2026-12-06(日)`. To add a rule, write such a function and add it to `補足規則群`. A rule returns nothing when its words aren't in the question, so unrelated questions get no notes.
2. **Passed just before the question.** The notes are a `system` message right before the latest question, like the web search results, not part of the instructions at the top. The start of what is sent stays the same, so Ollama can reuse its work on it, and earlier questions don't carry old dates.
3. **The browser's time zone.** The page sends its UTC offset in minutes (`tz`) with each answer request. Without it, the offset of the computer running ohanashi is used. ohanashi may run on another machine reached over Tailscale, so the browser's is preferred.
4. **Weeks run from Monday to Sunday.** 来週 is next Monday to Sunday. A weekday with no 今週・来週 in front (金曜) gets both the next and the last one, since it can mean either.
5. **Longer words first.** 一昨日 is read before 昨日 and removed from the question, so it isn't read twice. A number after 月 (`12月3日後半`) is a date, not "3 days later".

### Search result count

1. **The count follows the context length.** A fixed 5 results were too many for a short context and too few for long research. The count, the characters per result and the characters per page are picked from three sizes by the context length (`num_ctx`; Ollama's default when unknown counts as the middle size).
2. **The remaining room counts too.** For tool calls, twice the room left after the last request (context length minus the tokens sent, `prompt_eval_count`) is used instead when it is smaller, so a long conversation gets fewer and shorter results instead of pushing out earlier messages.
3. **The model may choose the count.** `web_search` has `max_results`; the model knows best whether it is surveying or checking one fact. It is capped by the size (5, 8 or 10; the Ollama API allows up to 10), and a number written as a string (`"5"`) is accepted too. Without it, the size's count is used.
4. **SearXNG results without repeats.** SearXNG merges several engines, so the same URL can appear more than once. Results without a URL and repeated URLs are removed before counting.

### Rumination

1. **One step in front.** Small models are bad at reading the intent, noticing what is missing, searching and answering all in one question. Before answering, a step is added where the conversation's model only re-reads the question (temperature 0, same context length, not streamed). ☁ models get the same question, and their cost is counted as before.
2. **Confidence in words.** Models can't state their confidence well as a number, so it is one of `high`, `medium` and `low`. Ollama gets the answer's shape as a JSON schema (`format`), so even small models rarely break it. If a ☁ model adds text around it, the `{…}` is still found. If the intent or the confidence isn't one of the fixed words, it counts as unreadable and the answer goes on as before.
3. **Ask back only on low.** The model is told to say `medium` or higher when it can reasonably guess, and the text before the question asks it to fill gaps by guessing and say in a word how it guessed. If the previous answer was already a question back (starting with 💭), it doesn't ask again. The question back is stored in the thread as an answer, so the model sees it too.
4. **The question stays as it is.** The rewritten question goes in a `system` message just before the latest question (like the notes), and your question is not changed. Only the search query uses the rewrite. If the model rewrites it wrongly, the original is still there.
5. **Chosen per conversation.** It asks the model once more per answer, so it is a per-conversation setting (column `読直` in table 会話), off at first.

## Future candidates

- Put the page's files into the executable so it can start from any folder
- Web search: choose SearXNG's language and categories, check where a name points before `web_fetch` reads it
- Import conversations from exported JSON
- Attachments: choose PDF pages that have text to turn into images too (pages with many figures)
- Install models from the page (`/api/pull`), clean up unused models
- Sandbox: confirm commands before running them, run the container as the local user
- Documents: match Word's look with `砂場/見本.docx`, choose a PowerPoint template (`.potx`), Excel charts
- Trim long conversations to fit the model's context length (`num_ctx`)
- Rewrite a question and remake from there
- Model book: shorten Ollama's `keep_alive` when researching, record each model's strong languages, choose the researcher on the page
- Notes: more rules (units and currencies, holidays, English words such as tomorrow, dates like 12/24 with the weekday)
- Rules: writing `@name` in a question reads that rule for that question only. Export and import rules as Markdown files
- Documents: mix in keyword search (SQLite FTS5), read scanned pages with OCR, a vector index for large collections
- MCP: run stdio servers in the sandbox, confirm before using tools that change things, use the servers' resources and prompts too
- Voice: turn voice into text with a local speech model (whisper) so it never leaves the machine; choose the reading voice and speed
- Cloud: set the context length and capabilities per provider, count tokens used per person, APIs that aren't OpenAI-compatible (such as Anthropic, which would also allow prompt caching), windows that follow a provider's own reset times
- Worker: moving to a stronger worker after failed checks, several tasks with dependencies, choosing the worker per task
- Login: skip the password with the Tailscale Serve identity (`Tailscale-User-Login`), more than one administrator, per-person GitHub tokens

## Code signing policy

The Windows release files (`ohanashi-ollama.exe` and `ohanashi-setup-<version>.exe`) are going to be signed. Free code signing is provided by [SignPath.io](https://signpath.io), certificate by [SignPath Foundation](https://signpath.org) (we have applied; until it is approved, releases are unsigned).

- **What is signed:** only files built from this repository by the [Windows workflow](.github/workflows/Windows.yml) on GitHub-hosted runners, from a `v*` tag. Nothing built on a personal computer is signed. The installer downloads Ollama and Podman from their official sites; those are signed by their own publishers, not by us.
- **Roles:** committers and reviewers are the members of the [suru-lang](https://github.com/suru-lang) organization; every change goes through a pull request. Each signing request is approved by the maintainer, [sugarsweetrobotics](https://github.com/sugarsweetrobotics).
- **Privacy:** this program doesn't send information to other networked systems unless the user sets it up or asks for it. It talks to the user's own Ollama; to web search (the user's SearXNG, or Ollama's web search API with the user's key) only when the user turns web search on or the model researches its catalog; to GitHub only with the user's token or, for installed copies, to check `api.github.com` for a new release; and to the container engine on the same computer. Conversations stay in the local database.

## License

[MIT](LICENSE)
