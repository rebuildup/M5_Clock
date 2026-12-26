# AGENTS.md — M5_Clock

M5Stack 向け多機能時計ファームウェア(Arduino sketch `Clock.ino`)。source、compiled firmware、flashed device state、観測された device behavior は別々の identity として扱う。

## Governance

- Constitution: [`constitution/CONSTITUTION.md`](constitution/CONSTITUTION.md)
- Operating Model: [`organization/profiles/release-driven-solo.md`](organization/profiles/release-driven-solo.md)
- 配置契約(artifact の置き場所): `.agents/skills/onboarding/SKILL.md`

## Bootstrap / validation

- ファームウェア toolchain: Arduino IDE + M5Unified + ESP32 Arduino Core([README](README.md) 参照)。`mise.toml` の bun は Skills CLI 等の auxiliary tooling のみで、firmware toolchain を置き換えない。
- Agent Skill の復元: `mise run skills-bootstrap`(`bunx skills install --frozen-lockfile`)。更新は `mise run skills-update`。
- 検証: compile / upload は Arduino IDE で行う。compile 成功は flashed device の動作証明にならない。device 検証は board model・firmware source SHA・runtime observation を記録して結び付ける。

## Delivery

- durable work は GitHub Issue、ticket branch は Issue 番号のみ。最初の meaningful commit 後すぐに push して Draft PR を作る。詳細は `.agents/skills/github-delivery/SKILL.md`。
- `main` が released state。`main` への統合は release PR のみ、merge commit のみ。
- 中断からの復旧は会話履歴ではなく Issue / PR / branch / checkpoint から行う(`.agents/skills/agent-recovery/SKILL.md`)。

## Skills(能力ごとの担当)

実体は `.agents/skills/<name>/SKILL.md`。発火場面に当てはまる時だけ読む。

| 能力 | Skill | 使う場面 |
| --- | --- | --- |
| delivery | `github-delivery` | Issue / branch / PR / release の進め方 |
| recovery | `agent-recovery` | 中断・復旧・外部 side effect の扱い |
| implementation decisions | `engineering-decisions` | 実装判断の優先順位、user へ返す判断の境界 |
| code quality | `system-quality` + `code-naming` | コードの初回実装・追加・変更・命名。**変更開始時に必ず読む** |
| quality gate | `quality-gate` | verification level、gate、CI の設計と実行 |
| debugging | `diagnosing-bugs` | 再現できる失敗の原因特定 |
| debug execution | `debug-execution` | デバッグ・動作確認の実行経路選択。**GUI を伴い得る確認でのみ発火** |
| non-interference | `non-interference-execution` | agent-managed execution 全般。**常に適用** |
| correctness | `correctness-assurance` | 重要な不変条件の保証手段の設計 |
| security advisory | `security-maintenance` | dependency(M5Unified 等)の脆弱性情報の取り込み |
| design before build | `design-refinement` | 非自明な feature / architecture / product design の実装前整理 |
| orchestration | `parallel-orchestration` | subagent / 複数 worker への分解・委譲 |
| code review | `code-review` | branch / PR diff の規約・仕様照合レビュー |
| onboarding | `onboarding` | contributor / agent 向け docs の初期化・更新 |
| prose | `writing-discipline` | README / Issue / PR / commit 等、残る文章を書く前 |
| prose (日本語) | `natural-japanese` | 日本語の reader-facing 文章の推敲 |
| interaction | `interaction-discipline` | user とのやりとり、質問の絞り方、blocker の見せ方 |
| skill selection | `skill-selection` | Skill の導入・更新・採否の判断 |
| policy evaluation | `policy-evaluation` | Skill / policy 自体を変更する時の評価 |

Skill の版確認・更新手順は `skill-selection` に従う。外部 Skill は `skills-lock.json` と `.gitignore` で管理し、`.agents/skills/` と `.claude/skills/` は commit しない。

## Firmware / device boundaries

- Arduino/M5Stack の board 設定と M5Unified が firmware toolchain の authority。
- source の compile evidence と flashed device の evidence は分離する。board model、firmware candidate/source SHA、runtime observation を記録する。
- `credentials.h` を commit しない。Wi-Fi credential の値を出力・推測しない。
- network / NTP の可用性 failure を、無関係な timer / UI defect の証明として扱わない。

## House rules

- source code(identifier、comment、log を含む)と commit message は英語。internal documentation・Issue・PR・review discussion は日本語。
- commit message の形式: `<work-prefix>: <ごく短い title>`
- text search は `rg` / `rg --files`。
- 一時出力は project root の `.tmp/` 配下のみ。一時 artifact の契約は `.agents/skills/onboarding/references/temporary-artifacts.md`。
- 新しい script を `.py` で追加しない。project の言語か shell を使う。
- project 固有の rule を global 設定・home directory・agent の私的 memory にだけ置かない。repository に残す。

## Execution boundaries

- GUI を伴い得るデバッグ・動作確認では `debug-execution` に従う。実機確認が必須でも前面デバッグへの fallback は禁止。既定外の GUI 手段・実入力は現 interaction での個別明示承認が必要。認定済み既定経路がなければ BLOCKED / NOT_RUN とする。
- agent-managed execution は `non-interference-execution` の非干渉契約に従う。GUI デバッグの有無に関係なく全実行経路へ適用する。
