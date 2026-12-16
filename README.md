# React Playground

React の技術学習に使う npm workspaces モノレポです。トップページで API と PostgreSQL の接続状況を確認できます。

## 構成

| ディレクトリ      | 内容                                                                  |
| ----------------- | --------------------------------------------------------------------- |
| `apps/web`        | React、React Router、Vite、Tailwind CSS。React は `StrictMode` で起動 |
| `apps/api`        | Hono API、Drizzle のスキーマと SQL マイグレーション                   |
| `packages/shared` | ヘルスチェックの Zod スキーマと、スキーマから推論した TypeScript の型 |
| `e2e`             | Playwright によるブラウザから DB までの疎通テスト                     |

各 workspace で TypeScript の `strict` を有効にしています。ESLint は型情報を利用する `typescript-eslint` の推奨設定と、React Hooks プラグインの公式推奨設定を使用します。

## 開発環境を起動する

Node.js 26.15.0（LTS）、npm 12.2.3、Docker と Docker Compose v2 が必要です。Node.js のバージョンは `.nvmrc` に固定しています。以下は Bash などのシェルの例です。

```sh
nvm install
nvm use
npm --version
# npm が 12.2.3 でなければ npm install --global npm@12.2.3 を実行
npm ci
cp .env.example .env
docker compose up -d --wait db
npm run db:migrate
npm run db:seed
npm run dev
```

- Web は [http://localhost:3000](http://localhost:3000)。
- カンバンは [http://localhost:3000/kanban](http://localhost:3000/kanban)。`GET /api/kanban/cards` で PostgreSQL のカードを取得します。
- API のヘルスチェックは [http://127.0.0.1:3001/api/health](http://127.0.0.1:3001/api/health)。マイグレーション済みのテーブルを DB に問い合わせ、成功時は `200`、失敗時は `503` を返します。
- OpenAPI 3.1 の定義は [http://127.0.0.1:3001/api/openapi.json](http://127.0.0.1:3001/api/openapi.json)。ヘルスチェックのレスポンス定義とブラウザでの検証は、同じ共有 Zod スキーマを使います。

ブラウザは Web と同じオリジンの `/api` にリクエストし、Vite が API に転送します。開発用の設定はルートの `.env` に置きます。ポートを変える場合は `WEB_PORT`、`API_PORT` を更新し、DB のポートや認証情報を変える場合は対応する接続 URL も更新してください。初期化済みの開発用ボリュームには作成時のユーザーと認証情報が残ります。`.env` は Git の管理対象外です。

DB スキーマを変更したら `npm run db:generate -- --name=変更内容` で生成した `apps/api/drizzle/` 内の SQL とメタデータを確認し、コードと一緒にコミットします。`npm run db:migrate` で開発用 DB に適用できます。

`npm run db:seed` はカンバンのサンプルカードを4枚登録します。同じ ID のカードが既にある場合は、そのデータを保持します。

## テスト

```sh
npm test
docker compose up -d --wait db-test
npm exec -- playwright install chromium
npm run test:e2e
```

Linux でブラウザのシステム依存パッケージが不足している場合は、`npm exec -- playwright install --with-deps chromium` を使います。

Vitest のテストは DB を起動せずに実行でき、Web のテストは React Testing Library を使います。Playwright は `TEST_DATABASE_URL` の DB にマイグレーションとシードを適用してから、Web と API をそれぞれ `3100`、`3101` で起動します。開発用 DB とテスト用 DB はコンテナ、ポート、認証情報、データ領域が別です。テスト用 DB のデータはコンテナを停止すると消えます。

## コマンド

リポジトリのルートで実行します。

| コマンド                  | 実行内容                                    |
| ------------------------- | ------------------------------------------- |
| `npm run dev`             | Web と API を同時起動                       |
| `npm run dev:web`         | Web を起動                                  |
| `npm run dev:api`         | API を起動                                  |
| `npm run db:generate`     | スキーマ差分から SQL マイグレーションを生成 |
| `npm run db:migrate`      | 開発用 DB に適用                            |
| `npm run db:migrate:test` | E2E テスト用 DB に適用                      |
| `npm run db:seed`         | 開発用 DB にカンバンのサンプルを登録        |
| `npm run typecheck`       | 全 workspace と E2E の型チェック            |
| `npm run lint`            | ESLint で検査                               |
| `npm run format`          | Prettier で整形                             |
| `npm run format:check`    | Prettier で整形済みかを確認                 |
| `npm test`                | Vitest で Web と API のテストを実行         |
| `npm run test:e2e`        | Playwright で E2E テストを実行              |
| `npm run build`           | 共有パッケージ、API、Web の順でビルド       |
| `docker compose down`     | DB コンテナを停止。開発用のデータは保持     |

ビルド後は `npm run start --workspace @react-playground/api` でコンパイル済み API を、`npm run preview --workspace @react-playground/web` で Web のビルドを確認できます。

GitHub Actions は push と pull request で `npm ci`、型チェック、Lint、フォーマットチェック、Vitest、ビルド、Playwright を実行します。CI の E2E では Docker Compose でテスト用 DB を起動します。依存関係を変更したらルートの `package-lock.json` もコミットしてください。
