# PetBasis ペット栄養・誤食安全・動物病院料金相場 API / Remote MCP 公開ドキュメント

> [English README is here](./README.md)

日本の犬・猫向け決定論データ・計算インフラ **PetBasis API / Remote MCP（全 10 MCP ツール・全 13 REST エンドポイント）** の公開ドキュメント、Official MCP Registry メタデータ（`com.mofugurashi/petbasis`）、クライアント接続設定例、実測 12 ケース検証データセット、およびペット栄養スクール向け演習教材を収録しています。

## 3 本柱の決定論データ・計算エンジン

1. **柱 1：ペット栄養・手作り食・市販フード乾物換算（文科省八訂増補2023年 2,538 品目 × AAFCO 2016 / FEDIAF 2024）**
   - 文部科学省公開の原データ（政府標準利用規約第 2.0 版）のみを独自加工。**文科省八訂 2,538 食品＋必須アミノ酸 12 成分（1,996 食品）＋定番補完素材プリセット 12 種**（卵殻 Ca・サーモンオイル等）＋**禁忌・中毒食材の自動クロスチェック**（たまねぎ・ぶどう・アボカド等）に対応。
   - 猫は植物性 β-カロテンを除外したレチノール単独評価を採用し、Ca:P 比・オメガ 6:3 比・乾物比（DM）・1,000 kcal あたり換算を決定論算出。八訂未収載 3 項目（**タウリン・コリン・塩素**）は `0` 欠乏と混同せず `unmeasured_in_mext` として明示分離。
   - **市販フード乾物換算（`convert_commercial_food_dm`）**：袋裏の保証成分から DM%・炭水化物（NFE%）・修正 Atwater 推定カロリー・AAFCO/FEDIAF 比較を即算出。
   - RER/DER（BCS 1–9 適正推定体重補正・おやつ上限 3 出典併記）および給与量計算の**ドライ＋ウェット/フレッシュのミックスフィーディング対応＋1 日飲水量目安**・7〜14 日段階切替表。
2. **柱 2：誤食・中毒・食材＆猫アロマ安全性・非診断トリアージ**
   - 中毒 34 物質・食材/植物/精油/家庭用品 121 項目（計 155 項目）・緊急サイン 27 項目を一次出典付きで構造化。
   - 体重別 `mg/kg` / `g/kg` リスク帯、遅延発症ウィンドウ、禁止応急処置、日本中毒情報センター（中毒110番）連絡先を返却（全件 `safe_guarantee: false`）。
   - 出典間で見解が割れる論点は `source_divergence`、本監修確認項目は `verification_status` として透明に開示。
3. **柱 3：全国 47 都道府県・2,040 院の動物病院 診療料金相場**
   - 一次データ出典「もふぐらし 全国動物病院 診療料金実態集計」（`https://mofugurashi.com/souba/about.html`）をもとに、**全国 47 都道府県・2,040 院調査（都市部 11 都道府県は県別中央値を直接返却、その他 36 府県は 10 院未満統計保護のため地方・全国統計へ自動フォールバック）**で 22 項目（＋内訳 4 種）の中央値・四分位（p25/p75）・院数・信頼度区分を提供。
   - **10 院未満セル金額非公開（47 都道府県 1,034 セル中 879 セルをマスク）・個別病院情報ゼロ・評価語ゼロ・特定ペット保険推奨ゼロ**を機械強制。

> **ブラウザ試用・法人機能**: MCP 設定なしでログイン直後に試せる **お試し計算プレイグラウンド**（`https://console.mofugurashi.com/playground`）、法人向け **バッチ計算 API**（`POST /v1/batch/calculate`・最大 20 件一括）＆ **計算証跡（`calculation_audit`：`calculation_id`＋入力ハッシュ＋データ版）** にも対応しています。

> **注記**: 本リポジトリは公開ドキュメント・接続設定・実測検証データセット・演習教材のみを収録しています。サーバー本体コードや非公開集計元データは含まれていません。

## エンドポイント一覧

| サービス | URL |
|---|---|
| Remote MCP（Streamable HTTP・stateless） | `https://mcp.mofugurashi.com/mcp` |
| Official MCP Registry | `com.mofugurashi/petbasis` |
| MCP Server Card | `https://mcp.mofugurashi.com/.well-known/mcp-server-card` / `https://mcp.mofugurashi.com/.well-known/mcp.json` |
| REST API v1 | `https://api.mofugurashi.com/v1` |
| 公開カタログ（認証不要・0 unit） | `https://api.mofugurashi.com/v1/meta/catalog` |
| Remote MCP 案内ページ | `https://mofugurashi.com/mcp/` |
| 開発者 API ページ | `https://mofugurashi.com/developers/` |
| 公式パートナープログラム | `https://mofugurashi.com/developers/partners/` |
| FAQ・全エラーコード一覧 | `https://mofugurashi.com/developers/faq/` |
| 開発者コンソール・課金管理 | `https://console.mofugurashi.com/` |
| お試し計算プレイグラウンド（MCP 設定不要） | `https://console.mofugurashi.com/playground` |
| OpenAPI 3.1 / `llms.txt` | `https://mofugurashi.com/openapi.json` / `https://mofugurashi.com/llms.txt` |

## 全 10 Remote MCP ツール（すべて `readOnlyHint: true`）

| # | ツール名 | 消費 units | 概要 |
|---:|---|---:|---|
| 1 | `get_catalog_metadata` | 0 | データ版・対応項目数・法的境界の取得 |
| 2 | `calculate_pet_energy` | 1 | RER/DER・BCS 1–9 補正・**1 日飲水量目安**・おやつ上限（WSAVA 10% / 環境省 20% / ASPCA 5% 併記） |
| 3 | `search_japanese_foods` | 1 | 文科省八訂増補2023年 2,538 品目の食材コード・100g 栄養検索 |
| 4 | `analyze_homemade_recipe` | 2 | 文科省八訂 2,538 食品＋**必須アミノ酸 12 成分（1,996 食品）**＋**定番補完素材プリセット 12 種**＋**禁忌・中毒食材の自動クロスチェック**、猫レチノール単独評価×AAFCO/FEDIAF、Ca:P 比・DM 乾物比判定（未収載 3 項目：タウリン・コリン・塩素は明示分離） |
| 5 | `calculate_feeding_plan` | 1 | 市販総合栄養食の 1 日給与量 (g)・1 食量・**ドライ＋ウェット/フレッシュのミックスフィーディング対応**・7〜14 日段階切替表 |
| 6 | `convert_commercial_food_dm` | 1 | 市販フード袋裏の保証成分から **DM%・炭水化物（NFE%）・修正 Atwater 推定カロリー・AAFCO/FEDIAF 比較**を即算出 |
| 7 | `check_pet_toxin_exposure` | 1 | 誤食の体重別 mg/kg リスク帯・遅延発症・禁止応急処置・中毒110番案内 |
| 8 | `check_pet_food_and_home_safety` | 1 | 食材・植物（ユリ等）・猫×精油/お香の 4 区分安全性一括照会 |
| 9 | `get_vet_triage_checklist` | 1 | 一般的な「すぐ受診」緊急サイン・受診時伝達リスト（非診断） |
| 10 | `lookup_vet_price_benchmark` | 1 | 全国 47 都道府県・2,040 院の診療料金相場（都市部 11 都道府県は県別中央値を直接返却、その他 36 府県は 10 院未満統計保護のため地方・全国統計へ自動フォールバック）＆ライフイベント別予算目安 |

> REST API 専用エンドポイントとして `GET /v1/usage`（0u）・`POST /v1/vet-prices/budget-estimate`（1u）・法人向け **`POST /v1/batch/calculate`**（最大 20 件一括・`calculation_audit` 証跡付）を備え、**全 13 REST エンドポイント**を提供します。

## クイックスタート

### 1. URL 1 行で接続（OAuth 2.1・おすすめ）またはブラウザで即試用
Claude.ai（Pro / Max / Team 等の有料プラン）や ChatGPT（カスタムコネクタ対応プラン）のカスタム Remote MCP 画面に下記 URL を貼り付けてログイン承認するだけです（無料プランでは Claude Desktop 設定ファイルまたは Cursor / VS Code から接続可能・初回 **60 units 無料お試し**［30 日有効・1 日 30 units・紹介リンク経由 +30 で合計 90 units］・クレカ不要・自動課金なし）。MCP 設定なしで試したい場合はログイン直後に [お試し計算プレイグラウンド](https://console.mofugurashi.com/playground) も利用できます。

```text
https://mcp.mofugurashi.com/mcp
```

### 2. クライアント設定・コード例（`examples/`）
- [`examples/claude_desktop_config.json`](./examples/claude_desktop_config.json)
- [`examples/cursor_mcp.json`](./examples/cursor_mcp.json)
- [`examples/gemini_settings.json`](./examples/gemini_settings.json)
- [`examples/python_quickstart.py`](./examples/python_quickstart.py)
- [`examples/typescript_quickstart.ts`](./examples/typescript_quickstart.ts)

### 3. 実測 12 ケース検証データセット＆スクール演習教材
- [`benchmarks/mofugurashi-v1-cases.json`](./benchmarks/mofugurashi-v1-cases.json) — 計算エンジン v1.1.0 の実測 12 ケース検証 JSON（[`benchmarks/verify-benchmark.mjs`](./benchmarks/verify-benchmark.mjs) で自動検査可能）
- [`school-workshop/lesson-plan-ja.md`](./school-workshop/lesson-plan-ja.md) — ペット栄養・手作り犬ごはんスクール向け 90 分演習ワークシート（MIT ライセンス・無償利用可）

## 料金プラン（税込・完全セルフサーブ）

| プラン | 月額（税込） | 含み units | レート上限 | 超過従量・利用範囲 |
|---|---:|---|---|---|
| **Free Trial** | 0 円（30 日） | 60 units（30/日） | 15 req/分（最大 5 req/秒） | 超過 OFF 固定・MCP + REST + プレイグラウンド試用（紹介経由 +30 で計 90u） |
| **Hobby MCP** | 1,980 円 | 300 / 月 | 5 req/秒 | 超過 OFF 固定・Remote MCP ＋ ブラウザお試し計算（`/playground`）（非商用・≒レシピ検算 約 150 回/月） |
| **Pro MCP** | 4,980 円 | 1,500 / 月 | 5 req/秒 | 超過 OFF 固定・**Remote MCP ＋ 個人検証・社内/講師補助向け REST API 両対応**（第三者公開アプリ・D2C・SaaS 組込およびバッチ API は Business 専用） |
| **Business Starter** | 14,800 円 | 5,000 / 月 | 5 req/秒 | +3.0 円/u（初回既定キャップ 0）・REST + MCP + **バッチ API（最大 20 件）** + 計算証跡 |
| **Business Growth** | 39,800 円 | 20,000 / 月 | 15 req/秒 | +2.0 円/u（初回既定キャップ 0）・REST + MCP + **バッチ API（最大 20 件）** + 計算証跡 |
| **Business Scale / Campus** | 79,800 円〜 | 60,000 / 月 | 30 req/秒 | +1.5 円/u（初回既定キャップ 0）・REST + MCP + **バッチ API（最大 20 件）** + 計算証跡 |

## 公式パートナープログラム

手作り犬ごはん講師・ペット栄養スクール・トリマー・発信者・開発者向けに **公式パートナー制度（初期費用無料・審査承認制）** を提供しています。

- **継続報酬**：有料プラン月額基本料（税抜）の **標準 25%（先着 20 名の初期優遇枠は 30%）** を初回課金から **12 か月間継続** 還元（90 日帰属・30 日確定ロック・最低支払 5,000 円・振込手数料 0 円・請求書不要）。
- **紹介先（被紹介者）特典**：専用紹介リンクからの新規登録で初回無料枠が **60 → 90 units（+30 units）** へ自動増量（90 日有効・カード登録不要）。
- **詳細・応募**：`https://mofugurashi.com/developers/partners/`（一般ユーザー紹介による双方 +30 units ボーナスも登録不要で利用可能）

## 法令・安全ガード

- **獣医師法 17 条遵守**: 病名診断・処方・治療薬用量・疾患向け療法食の自動設計は一切行いません。
- **ペットフード安全法・薬機法遵守**: 手作り食を総合栄養食と同等と断定せず、医薬品的効能語・AAFCO公認等の誤認表現を排除しています。
- **獣医療法・保険業法遵守**: 料金相場から個別病院情報・評価語・特定ペット保険の推奨を完全排除しています。

## ライセンス・運営

本リポジトリ内のドキュメント・設定例・検証データセット・演習ワークシートは [MIT License](./LICENSE) のもとで提供されます。

運営：Stellica株式会社（もふぐらし運営事務局 / `mofugurashi.com`）
