# Chiêm nghiệm — Tử Vi & Thần Số Học (`b3_tuvi`)

> **Current planning:** [Wave 7 roadmap](docs/planning/MASTER_ROADMAP.md) and [current status](docs/planning/CURRENT_STATUS.md). Dated branch checkpoints below are historical, not current work in progress.

> **Active plan:** [Knowledge Activation — Wave 5](docs/planning/MASTER_ROADMAP.md) and [current status](docs/planning/CURRENT_STATUS.md); [Three-Anti coordination](docs/planning/THREE_ANTI_KNOWLEDGE_ACTIVATION.md) describes ownership and handoffs. The dated branch notices below are historical, not the current main status. Private calculation and preparation do not imply public interpretation or deployment.

> **Current supporting reconciliation — 2026-11-10 Asia/Saigon, IN_PROGRESS.** Local `phutinh/main-reconciliation` combines supporting `55cd7078` with latest verified main `5bd73fd9` (merged #438). General supporting knowledge is **52 canonical /37 RELEASED /15 WITHHELD /27 unregistered**; supporting contextual units are **8 canonical, all WITHHELD /0 RELEASED**. The combined V3 artifact is **106/135 RELEASED**, preserving all127 incoming-main records and authority base `57eee207`; no unmerged #506 decisions are adopted. [Reconciliation evidence](docs/engineering/supporting-campaign/MAIN_RECONCILIATION_2026-11-10.md) records focused tests and two independently found/fixed merge/UI defects. Final [PR #464](https://github.com/hptbee/b3_tuvi/pull/464) remains DRAFT; current full-suite acceptance and integration delivery are pending. Earlier “running” claims and counts below are dated checkpoints, not current PASS evidence. No new editorial approval or release is claimed.


> **Latest supporting integration checkpoint — 2026-11-08 Asia/Saigon, IN_PROGRESS.** On `feature/phutinh` at `e76bddfb25c9bfc462bc167019f1c366164b0497`, general knowledge is **52 canonical /37 RELEASED /15 WITHHELD /27 unregistered** across79 identities. Supporting contextual records are **2 canonical /0 RELEASED**, both Giải Thần and WITHHELD. This supersedes earlier supporting-branch checkpoints below, not historical main facts. Main remains `c52fb6cddd13001a6154a490a71c4c6a2421f6ce`; final [PR #464](https://github.com/hptbee/b3_tuvi/pull/464) exists and remains DRAFT. Full backend acceptance is running on isolated `e76bddfb`; frontend full acceptance and reconciliation with major [#438](https://github.com/hptbee/b3_tuvi/pull/438) remain pending. No new editorial approval, release or deployment is claimed.

> **Supporting-star campaign checkpoint (2026-11-08, IN_PROGRESS):** development is isolated on `feature/phutinh`; the inspected main baseline `c52fb6cd` still has 51 canonical supporting records, 37 released. Integration checkpoint `36ec85a5` has **52 canonical / 37 RELEASED / 15 WITHHELD / 27 unregistered** after the source-scoped Lưu Hà addition. No new public release or deployment is claimed. See the [campaign tracker](docs/engineering/supporting-campaign/README.md) for source limits, pending eligible editorial review and final acceptance. The older dated main overview below is preserved as a historical checkpoint.

Ứng dụng web giúp người dùng khám phá lá số Tử Vi và tìm hiểu các góc nhìn về bản thân. Giao diện theo hướng **landing page**, với menu ngang, phần giới thiệu, hai khu vực Tử Vi/Thần Số Học, form lập lá số và FAQ.

**Tử Vi đã có công cụ tính.** **Thần Số Học** có báo cáo nhiều chương trên `/than-so-hoc`: bảy chỉ số cốt lõi, lưới ngày sinh/tên/ghép, chu kỳ 9 năm/12 tháng, đỉnh/thử thách, **154 bài diễn giải** (catalog `1.2.0`), xuất/nhập JSON (tính lại trên server), in A4, và **năm nhóm chỉ số nâng cao chỉ công thức** (Hidden Passion, Karmic Lessons, Balance, Rational Thought, Bridge — PR #31): hiển thị số và trace, **lời luận withheld**. Quy ước `pythagorean-vn-v1` `1.2.0`; chưa `FORMULA_SOURCE_VERIFIED` hay phát hành production. Xem [trạng thái triển khai](docs/numerology/IMPLEMENTATION_STATUS.md) và [Roadmap Thần Số Học](docs/planning/ROADMAP_NUMEROLOGY_A_TO_Z.md).

> Dành cho developers/agents: bắt đầu tại [Documentation index](docs/README.md), rồi [AI Context](docs/engineering/AI_CONTEXT.md), [Agent Engineering](docs/engineering/AGENT_ENGINEERING.md) và [Contributing](docs/engineering/CONTRIBUTING.md). Trước khi sửa công thức Tử Vi, đọc thêm [Domain Knowledge](docs/tuvi/DOMAIN_KNOWLEDGE.md). Test phần mềm đạt không đồng nghĩa công thức hoặc lời luận đã được đối chiếu nguồn.

**Trạng thái `feature/chinhtinh` (checkpoint 09/11/2026 `ec154f33`, PR #438 Draft):** V3 có **104/116 reading RELEASED**, 12 WITHHELD, **77/168 ô** (45,8%), **11/14 chính tinh tại Mệnh**. Số runtime-authorized **104 reading / 77 ô** mới được suy ra từ pin `57eee207`, không phải xác nhận đã deploy. #489, #490, #493, #494 đã merge; #493/#494 chỉ nghiên cứu, **không kích hoạt D-1 hay quyết định nghiệp vụ**. **63 ô SOURCE_READY trong matrix đang bị PR #492 (OPEN) phản biện**; #494 còn cho thấy giới hạn mô hình không hỗ trợ hứa hẹn 85–90% hiện nay. Xem [CURRENT_STATUS](docs/planning/CURRENT_STATUS.md) và [TRACKER](docs/planning/chinhtinh-campaign/TRACKER.md).

**Trước đó (đối chiếu `main` `0c562209`, 07/11/2026, lịch sử):** Xem [CURRENT_STATUS](docs/planning/CURRENT_STATUS.md) và [MASTER_ROADMAP](docs/planning/MASTER_ROADMAP.md). Artifact V3 **45/59 reading RELEASED**, 14 WITHHELD, **23/168 ô chính tinh × cung**, **11/14 chính tinh tại Mệnh**. Runtime được phép phục vụ **44 reading / 22 ô / 10 chính tinh tại Mệnh** vì Thiên Cơ × Mệnh 03a (#431) đã release nhưng còn chờ cập nhật accepted base D-8: #430 đã merge/adopt S1/S2, nhưng `V3_DOMAIN_AUTHORITY_BASE` vẫn ghim `b2fe16ff`. Tri thức chung **1/14 chính tinh**, **37/51 phụ tinh RELEASED**, 14 phụ tinh WITHHELD, **51/79** phụ tinh đăng ký (28 chưa đăng ký; Thiên Không/Đào Hoa #432 vẫn withheld). Tất cả PR đã merge; #419 rút sáu reading Mệnh, #429 chỉ nghiên cứu bản sửa còn BLOCKED. #433 có Docker image fix/test tại SHA riêng, **không phải bằng chứng deploy**; CI trên `main` còn chạy khi kiểm tra và chưa có full-suite PASS.

**Ưu tiên lịch sử — Knowledge-First Research Strategy:** giữ phương pháp nghiên cứu đa nguồn, xuất xứ, ngữ cảnh và khác biệt trường phái theo [roadmap nghiên cứu](docs/planning/ROADMAP_KNOWLEDGE_RESEARCH.md). Thực thi hiện tại theo [MASTER_ROADMAP](docs/planning/MASTER_ROADMAP.md) và [CURRENT_STATUS](docs/planning/CURRENT_STATUS.md); [TUVI_ACTIVE_ROADMAP](docs/planning/TUVI_ACTIVE_ROADMAP.md) là snapshot 2026-10-26. T030–T038 vẫn là lịch sử engineering, T034 chưa được duyệt; không đồng nhất V3 contextual readings với legacy meanings hay AI narration.

## Trạng thái tính năng

| Khu vực | Hiện có | Giới hạn |
|---|---|---|
| Landing page | Hero, CTA đến form, hai lĩnh vực, hướng dẫn và FAQ | Không có tài khoản hoặc dashboard cá nhân |
| Tử Vi | Calendar V4 (1960–2199, quy ước UTC+7), an sao, 12 cung, explorer và reading mode | Độ đúng theo nguồn phải được đánh giá riêng với test kỹ thuật |
| Vị trí theo nguồn | Thiên Đức / Nguyệt Đức theo năm xem; [Tiểu hạn iztro](docs/tuvi/MODERN_MINOR_PROFILE.md) tuổi mụ 1–120 và [Đại hạn iztro](docs/tuvi/MODERN_MAJOR_PROFILE.md) tuổi mụ 1–125, có lựa chọn chi cung, can–chi hoặc liên kết Tứ Hóa theo bảng mặc định iztro | Chỉ đối chiếu vị trí; Đại hạn chỉ 12 chặng Cục..Cục+119, không tự suy tuổi hoặc luận vận hạn; hồ sơ cổ điển giữ khóa riêng |
| Ý nghĩa sao/cung | **1/14** chính tinh chung, **37/51** phụ tinh chung RELEASED; V3 contextual **104/116 RELEASED**, **77/168** ô theo artifact `feature/chinhtinh` `ec154f33`; runtime (suy ra) **104** reading / **77** ô | 12 V3 và 14 phụ tinh WITHHELD; 28/79 phụ tinh chưa đăng ký; legacy `/api/meanings/*` withheld; chưa có P3/M6 tổng hợp hoặc luận vận hạn |
| Cách cục | Đối chiếu catalog JSON; hiển thị trạng thái và giới hạn | Khớp điều kiện runtime không tự chứng minh thành/phá cách theo nguồn |
| Phân tích có cấu trúc | Cung, sao, quan hệ và nguồn; 14 claim nội bộ theo phạm vi riêng; V3 public đọc được theo từng sao × cung có release | Nội dung semantic legacy, lời tổng hợp cách cục/toàn lá số và lời vận hạn vẫn withheld |
| In / xuất JSON | In lá số, tải `la-so.json` | Không đồng nhất file xuất với gói luận giải V3 được phát hành; release API/UI là luồng riêng |
| Thần Số Học | Báo cáo nhiều chương: 7 chỉ số, lưới/tên/ghép, chu kỳ, đỉnh/thử thách, 154 bài đọc được, 5 chỉ số nâng cao (công thức), JSON import/export, in A4 | Catalog thử nghiệm; Master 33 / Challenge 0 / 5 chỉ số nâng cao: lời luận withheld; nguồn sách chưa xác minh; chưa staging/production |
| Nội dung khác | Các route Kiến thức, Tài liệu, Luận giải, Liên hệ | Nội dung vẫn còn sơ khai/placeholder |

### Luồng sử dụng

1. Vào trang chủ, chọn **Khám phá lá số của bạn** hoặc **Lập lá số** trên menu.
2. Nhập ngày sinh **dương lịch**, giờ sinh theo giờ Việt Nam và giới tính; họ tên không bắt buộc.
3. Chọn **Lập Lá Số** để mở kết quả; có thể chọn sao/cung hoặc mục **diễn giải đã phát hành** để đọc V3 contextual reading nếu lá số phù hợp. Nếu chưa có reading cho ô đó, UI hiển thị trạng thái chưa có, không tự sinh diễn giải. Trường hợp lịch không chắc chắn không được diễn giải như chắc chắn.
4. Có thể in, tải JSON hoặc chia sẻ đường dẫn. Trên điện thoại, vuốt ngang trong vùng lá số để xem đủ 12 cung.

Form đang sửa và dữ liệu lá số đã lập được tách riêng. Thay giờ sinh trong form chưa làm thay đổi lá số cho đến khi gửi lại. Request cũ bị hủy khi chuyển input/route; lỗi API có thông báo và thao tác thử lại.

### Luồng Thần Số Học

1. Chọn **Thần Số Học** trên menu, nhập ngày sinh dương lịch; họ tên khai sinh không bắt buộc. Không cần giờ sinh hoặc giới tính.
2. Chọn **Xem kết quả** để mở báo cáo nhiều chương: tổng quan, bảy chỉ số (kèm bài đọc khi đủ điều kiện), lưới ngày sinh, biểu đồ tên/ghép, kim tự tháp đỉnh/thử thách, chu kỳ 9 năm/12 tháng, mối nối và (khi có tên) năm chỉ số nâng cao **chỉ hiển thị phép tính**, không kèm bài luận mới.
3. Mở **Cách tính**, xuất/nhập JSON hoặc in A4. Họ tên chỉ vào JSON/bản in khi chọn. Sửa form giữ kết quả đã gửi đến khi tính lại.

Quy ước `pythagorean-vn-v1` **`1.2.0`**: Đường đời cộng tất cả chữ số ngày sinh; giữ 11/22/33 theo từng chỉ số (Thái độ về 1–9). Tên tiếng Việt chuẩn hóa theo spec; thiếu tên → chỉ số tên và chỉ số nâng cao unavailable. Catalog **`1.2.0`**: 154 bài (102 core/chu kỳ + 44 đỉnh + 8 thử thách); **33**, **Challenge 0** và lời luận cho chỉ số nâng cao **withheld**. `product_specification_only` — chưa đối chiếu ấn bản sách/chuyên gia.

### Route giao diện

| Route | Nội dung |
|---|---|
| `/` | Landing page; `#hai-goc-nhin` và `#lap-la-so` là các vị trí cuộn trên trang |
| `/la-so` | Form lập lá số; chưa có query thì chưa tính |
| `/la-so?day=15&month=6&year=1990&hour=8&gender=1` | Tự lập lá số từ query |
| `/than-so-hoc` | Landing và calculator Thần Số Học; không đưa dữ liệu sinh/tên vào query |
| `/kien-thuc`, `/tai-lieu`, `/luan-giai`, `/lien-he` | Các trang nội dung hiện có |

## Kiến trúc

| Thành phần | Công nghệ | Cổng mặc định |
|---|---|---|
| Frontend | React 19, React Router 7, Vite 5 | `5173` |
| Backend | Node.js 22+, Express 5, ES Modules | `5000` |
| Database | SQLite qua `node:sqlite` | File cục bộ |
| Kiểm thử | Node scripts, Vitest, Testing Library, Playwright/Chromium | CI trên GitHub Actions |

```text
b3_tuvi/
├── package.json                   # Chạy đồng thời backend/frontend
├── frontend/
│   ├── src/App.jsx                # Navigation, landing, form và luồng request
│   ├── src/App.css                # Lá số, panels và style hiện có
│   ├── src/Landing.css            # Landing page và menu chung
│   ├── src/components/            # Lá số, cách cục, chứng cứ, export
│   ├── src/numerology/            # Landing/form, HTTP boundary và kết quả Thần Số Học
│   ├── src/apiBase.js             # Gốc URL API
│   └── e2e/                      # Luồng landing, lá số, lỗi và download
├── backend/
│   ├── server.js
│   ├── scripts/                  # Test runner và coverage floor
│   ├── data/tuvi.sqlite          # Sinh cục bộ sau seed; không commit
│   └── src/
│       ├── engine/               # Đổi lịch, an sao, normalize, rule engine
│       ├── numerology/           # Profile, input và calculator thuần, có trace
│       ├── routes/               # Charts, meanings, combinations, interpretations
│       ├── interpretation/       # Phân tích cấu trúc, eligibility, tổng hợp
│       ├── knowledge/            # Provenance và kiểm tra tri thức
│       ├── time/                 # Time overlay và giới hạn năng lực
│       ├── ai/                   # Hỏi đáp cấu trúc, narrator prototype
│       ├── db/                   # SQLite và repositories
│       ├── data/                 # Catalog và bảng JSON
│       └── scripts/              # Seed dữ liệu
└── docs/                         # Domain, kiến trúc, roadmap và báo cáo
```

Frontend product code gọi REST API; một số frontend tests import backend làm fixture, không phải oracle độc lập. Engine Tử Vi ở `backend/src/engine/`. API cách cục đọc `backend/src/data/combinations.json`, không đọc bảng SQLite `combinations`.

## Yêu cầu

- **Node.js 22+** có `node:sqlite`; CI hiện dùng Node 22. Môi trường cloud đã được kiểm tra với Node 24.19.0.
- npm; các thư mục gốc, backend và frontend đều có lockfile.
- Chromium của Playwright nếu chạy E2E.
- Không cần database server, tài khoản hoặc API key để chạy luồng Tử Vi hiện tại.

## Cài đặt và chạy

### 1. Lấy mã nguồn và cài dependency

```bash
git clone https://github.com/hptbee/b3_tuvi.git
cd b3_tuvi
npm ci
npm ci --prefix backend
npm ci --prefix frontend
```

Trong môi trường cloud đã có checkout, dùng thư mục hiện có; không clone hoặc tạo worktree mới chỉ để chạy dự án.

### 2. Seed dữ liệu lần đầu

```bash
npm run db:seed --prefix backend
npm run db:combinations --prefix backend
```

- `db:seed`: upsert dữ liệu ý nghĩa sao và cung (nội dung legacy trong `backend/src/data/meanings/`); idempotent, một transaction, không xóa dòng nào; cần cho thao tác tra cứu trên lá số.
- `knowledge:project` / `knowledge:project:check`: dựng hoặc kiểm tra projection nghiên cứu (research-only, không ghi SQLite); xem [docs/engineering/KNOWLEDGE_PROJECTION_CONTRACT.md](docs/engineering/KNOWLEDGE_PROJECTION_CONTRACT.md).
- `db:combinations`: upsert bản catalog vào SQLite; API cách cục vẫn đọc JSON và không phụ thuộc bước seed này.
- SQLite mặc định: `backend/data/tuvi.sqlite`. Không xóa hoặc ghi đè file của người dùng; sao lưu trước khi thay đổi schema hoặc dữ liệu đang sử dụng.

### 3. Cấu hình cục bộ nếu cần

Tham khảo `backend/.env.example` và `frontend/.env.example`. Tạo `.env` riêng khi cần override, giữ nguyên file cục bộ đã có và không commit secrets.

| Biến | Thành phần | Mặc định / ý nghĩa |
|---|---|---|
| `PORT` | Backend | `5000` |
| `SQLITE_PATH` | Backend | File mặc định ở `backend/data`; đường dẫn tương đối tính từ thư mục chạy backend |
| `VITE_API_BASE_URL` | Frontend | `http://localhost:5000`; giá trị Vite đọc khi chạy/build |

### 4. Chạy chế độ phát triển

Từ thư mục gốc:

```bash
npm run dev
```

Hoặc chạy hai terminal:

```bash
# Terminal 1, từ thư mục gốc
npm run dev --prefix backend
```

```bash
# Terminal 2, từ thư mục gốc
npm run dev --prefix frontend -- --host 127.0.0.1 --port 5173 --strictPort
```

Frontend mặc định cổng 5173, backend cổng 5000. Kiểm tra backend bằng `GET /api/health`; phản hồi có `database: "sqlite"` khi database được khởi tạo.

## B3 / autodev trên Codex cloud

Các skill B3 không nằm trong Git checkout của sản phẩm: `.agents/skills` là index liên kết cục bộ, còn `.b3/home` có thể trỏ tới máy Windows. Trên Linux/cloud, chạy từ thư mục gốc:

```bash
bash scripts/setup-b3-cloud.sh
export B3_HOME="$(cat .b3/cloud-home)"
bash scripts/setup-b3-cloud.sh --verify
```

Bootstrap cài nguồn B3 được pin và dùng installer chính thức để tạo liên kết cho `$autodev` cùng các skill khác. Nó giữ nguyên `.b3/home`, không sao chép nội dung skill và không thay skill riêng đang có. Cần quyền đọc repository `hptbee/b3_ai-engineering` qua Git; không cần tự thêm token nếu authentication hiện tại hoạt động.

Kiểm tra hồi quy installer: `bash scripts/test-b3-cloud.sh` (có kiểm tra clone mới, cần mạng). Xem thêm [hướng dẫn Codex cloud](.cursor/README.md#codex-cloud--linux).

Codex cloud không đăng ký B3 vào catalog chỉ bằng việc tạo liên kết trên filesystem. Dùng tin nhắn thường: **`B3: autodev status`**, **`B3: plan <yêu cầu>`**, **`B3: autodev <yêu cầu hoặc plan>`**. `AGENTS.md` hướng dẫn agent đọc và thực hiện thủ tục B3 gốc; không cần menu `$skill` hoặc slash command. Xem [hướng dẫn B3 trên Codex cloud](docs/engineering/CODEX_CLOUD_B3.md). Không coi restart/Publish là bằng chứng native discovery hoạt động.

## API hiện có

| Method | Endpoint | Mô tả |
|---|---|---|
| `GET` | `/api/health` | Trạng thái ứng dụng và database |
| `GET` | `/api/numerology/profiles` | Profile thử nghiệm và trạng thái capability |
| `POST` | `/api/numerology/calculate` | Tính 7 chỉ số với trace; không lưu tên/ngày sinh; `no-store` |
| `POST` | `/api/charts/generate` | Tính và trả `lunarInfo`, `tuviInfo`, `normalizedChart`; không lưu ngày giờ sinh |
| `GET` | `/api/meanings/star/:name?palace=` | Ý nghĩa sao tại cung; dùng SQLite |
| `GET` | `/api/meanings/palace/:name` | Ý nghĩa cung; hỗ trợ cung kép `Mệnh / Thân` |
| `POST` | `/api/combinations/match` | Khớp cách cục từ `boxes`, `menhIndex`, `menhChi` |
| `GET` | `/api/combinations?type=` | Catalog JSON; lọc loại nếu truyền `type` |
| `POST` | `/api/interpretations/analyze` | Tính lại lá số từ input sinh và trả phân tích cấu trúc |
| `POST` | `/api/interpretations/ask` | Hỏi theo `questionId`/`topic`, dựa trên phân tích server; `prose: null` |

Input sinh dùng cho `/charts/generate` và `/interpretations/analyze`:

| Field | Kiểu | Yêu cầu |
|---|---|---|
| `name` | string | Không bắt buộc, tối đa 100 ký tự sau trim |
| `day`, `month`, `year` | integer | Ngày dương lịch tồn tại; năm `1200`–`2199` |
| `hour` | integer | `0`–`23` |
| `gender` | integer | `1` nam, `-1` nữ |

Ví dụ kiểm tra API bằng dữ liệu mẫu:

```bash
curl --fail --silent http://127.0.0.1:5000/api/health
curl --fail --silent http://127.0.0.1:5000/api/charts/generate \
  -H 'Content-Type: application/json' \
  --data '{"day":15,"month":6,"year":1990,"hour":8,"gender":1}'
```

API Thần Số Học đang hoạt động:

```bash
curl --fail --silent http://127.0.0.1:5000/api/numerology/profiles
curl --fail --silent http://127.0.0.1:5000/api/numerology/calculate \
  -H 'Content-Type: application/json' \
  --data '{"birthDate":{"year":1990,"month":6,"day":15},"fullName":"Nguyễn Văn An"}'
```

Chỉ `birthDate` bắt buộc; ngày phải tồn tại, năm 1200–2199 và không ở tương lai so với ngày tham chiếu Việt Nam. `fullName` tùy chọn; `profileId`, `profileVersion`, `locale` chỉ nhận các giá trị hiện được hỗ trợ. Không nhận chỉ số do client tính sẵn, giờ sinh, giới tính hoặc `referenceDate` do client gửi. Đường đời ví dụ trên là 4; Biểu đạt 3, Linh hồn 1, Nhân cách 11. Xem [API contract](docs/numerology/API_CONTRACT.md), [formula spec](docs/numerology/FORMULA_SPEC.md) và [fixtures](docs/numerology/FIXTURES.md). Không có endpoint lời luận/catalog nội dung.

## Kiểm thử

Từ thư mục gốc:

```bash
npm test --prefix backend
npm test --prefix frontend
npm run lint --prefix frontend
npm run build --prefix frontend
```

Backend runner chạy các test unit/integration được liệt kê trong `backend/scripts/runTests.mjs`, không chỉ `engine.test.mjs`. Test mới phải được đăng ký vào runner để CI thực sự chạy.

Coverage và kiểm tra CI:

```bash
npm run test:ci --prefix backend
npm run test:ci --prefix frontend
```

### E2E

Từ `frontend`:

```bash
cd frontend
npx playwright install --with-deps chromium
npm run test:e2e
```

Playwright tự khởi động backend/frontend theo `frontend/playwright.config.js`; có thể tái sử dụng server đang chạy. Nếu đã dùng `SQLITE_PATH`, `PORT` hoặc `VITE_API_BASE_URL` riêng, bảo đảm cấu hình khớp cổng/dữ liệu cần kiểm tra. Browser dependencies cần được cài theo quyền của hệ điều hành.

Các nhóm E2E hiện có:

- `chart.spec.js`: lập lá số, chứng cứ, xử lý request chậm, input đã gửi, in bằng bàn phím và mobile.
- `chart-errors.spec.js`: ngày sai, retry, lỗi cách cục và nội dung JSON download.
- `landing.spec.js`: CTA desktop/mobile, navigation và FAQ.
- `numerology.spec.js`: backend thật cho ngày/tên tiếng Việt, 11/22/33, lỗi validation; retry/snapshot/request chậm/navigation; keyboard, mobile và URL/storage riêng tư.

Tại commit [`8fc5a01`](https://github.com/hptbee/b3_tuvi/commit/8fc5a01), **15 E2E đã đạt trên Chromium trong môi trường cloud**. Đây là kết quả của lần chạy đó, không phải trạng thái CI live hoặc bằng chứng đúng chuyên môn. Môi trường cloud này dùng cấu hình ignored `.b3/playwright.cloud.mjs` với Chromium hệ thống; CI dùng cấu hình Playwright được commit.

Snapshot MVP Thần Số Học ngày 2026-10-13: **28 E2E (13 Thần Số Học + 15 regression) đạt** với Chromium hệ thống; 20 frontend tests, backend CI/coverage floor, lint/build đều đạt local. Chi tiết và giới hạn kiểm chứng ở [trạng thái triển khai](docs/numerology/IMPLEMENTATION_STATUS.md).

GitHub Actions có ba job `backend`, `frontend`, `e2e`; xem [.github/workflows/ci.yml](.github/workflows/ci.yml).

## Build và triển khai

```bash
npm run build --prefix frontend
npm run preview --prefix frontend
```

- `frontend/dist` là output static; `preview` chỉ dùng kiểm tra build cục bộ.
- Production: chạy backend riêng, đặt `VITE_API_BASE_URL` đúng trước khi build; nên dùng reverse proxy cùng origin.
- Static host phải rewrite các route SPA như `/la-so` và `/than-so-hoc` về `index.html`.
- SQLite cần volume có thể ghi và sao lưu; không để file database trong web root.
- CORS, giới hạn tần suất request và vận hành production cần được cấu hình theo môi trường. Không coi `npm run dev` là quy trình production.

## Dữ liệu cá nhân và giới hạn diễn giải

Thần Số Học gửi input bằng POST và không ghi tên/ngày sinh vào SQLite, URL hoặc browser storage; phản hồi (kể cả lỗi/preflight) có `Cache-Control: no-store`. Form và kết quả giữ trong bộ nhớ trang; reload/chuyển trang không khôi phục hồ sơ. Dữ liệu vẫn được gửi đến backend để tính; trace/tên chuẩn hóa trong phản hồi cũng là dữ liệu riêng tư.

API lập lá số không ghi ngày giờ sinh vào SQLite. Tuy nhiên, **URL chia sẻ chứa dữ liệu nhập**, có thể xuất hiện trong lịch sử trình duyệt, screenshot hoặc hệ thống log bên ngoài. File JSON/in cũng là dữ liệu người dùng chủ động xuất; không đồng nhất “không lưu database” với “không có dữ liệu nhạy cảm”. Bảng `horoscopes` từ phiên bản cũ, nếu có, vẫn tồn tại.

Tử Vi và Thần Số Học là các hệ thống diễn giải mang tính tham khảo. Runtime match, kết quả tính số, nguồn công thức và nội dung đã được duyệt là các trạng thái khác nhau. Không tự nâng trạng thái nguồn hoặc thêm lời luận chỉ vì test xanh.

## Roadmap và tài liệu

| Tài liệu | Phạm vi |
|---|---|
| [Trạng thái Thần Số Học](docs/numerology/IMPLEMENTATION_STATUS.md) | Năng lực MVP hiện có, test evidence và backlog kế tiếp |
| [Roadmap Thần Số Học A–Z](docs/planning/ROADMAP_NUMEROLOGY_A_TO_Z.md) | Kế hoạch mới: công thức, chuẩn hóa tên, engine, API, nội dung, UX, tests và phát hành |
| [Roadmap tổng Tử Vi](docs/planning/MASTER_ROADMAP.md) | **Roadmap Data-first đang áp dụng**: sửa 14 V3 WITHHELD (đặc biệt sáu OD-PP-1), hoàn thiện 12 phụ tinh WITHHELD và 30 chưa đăng ký, mở rộng P2 ngoài Mệnh, rồi P3/M5/M6 về sau |
| [Trạng thái hiện tại](docs/planning/CURRENT_STATUS.md) | **Nguồn trạng thái duy nhất**: ma trận tính năng DONE/PARTIAL/NOT_STARTED/BLOCKED/UNVERIFIED |
| [Roadmap Tử Vi đang áp dụng (bản chụp)](docs/planning/TUVI_ACTIVE_ROADMAP.md) | Bản chụp trạng thái ngày 2026-10-26, giữ làm lịch sử |
| [Roadmap nghiên cứu Tử Vi — Knowledge-First](docs/planning/ROADMAP_KNOWLEDGE_RESEARCH.md) | **Đang áp dụng:** nghiên cứu đa nguồn, kiểm kê sách/ebook, tri thức và khác biệt trường phái; không tự khởi chạy AutoDev |
| [Roadmap Tử Vi Sprint 9–14](docs/planning/ROADMAP_SPRINT_9_14.md) | Lịch sử kế hoạch engineering, hiện tạm hoãn sau khi chuyển hướng sang nghiên cứu |
| [AutoDev Master Plan V2](docs/planning/AUTODEV_MASTER_PLAN_V2.md) | Lưu lịch sử và backlog engineering; chỉ dùng khi có yêu cầu triển khai riêng |
| [AI Context](docs/engineering/AI_CONTEXT.md) | Map file và hướng dẫn developers/agents |
| [Architectural Overview](docs/architecture/ARCHITECTURAL_OVERVIEW.md) | Luồng dữ liệu và kiến trúc Tử Vi |
| [Contributing](docs/engineering/CONTRIBUTING.md) | Quy tắc thay đổi mã nguồn, domain và dữ liệu |
| [Domain Knowledge](docs/tuvi/DOMAIN_KNOWLEDGE.md) | Thuật ngữ và quy tắc Tử Vi |
| [Remaining Coverage Gaps](docs/engineering/quality/REMAINING_COVERAGE_GAPS.md) | Gaps của báo cáo Sprint 8; cần đối chiếu với tests mới |

Roadmap giữ backlog A–Z và snapshot triển khai thực tế. MVP thử nghiệm đã có profile/spec và fixture tính tay độc lập; nguồn bên ngoài, nội dung diễn giải, V1 nâng cao và release gates còn riêng biệt, chưa được đánh dấu hoàn thành.

## Local human review tooling

The [Star Knowledge review workbench](scripts/review/README.md) generates ignored, internal-only Markdown review packets. It is read-only: it never records approvals, changes release eligibility or serves draft content publicly.
