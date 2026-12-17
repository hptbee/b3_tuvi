import { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Routes, Route, Link, NavLink, useLocation, useMatch, useNavigate, useNavigationType, useSearchParams } from 'react-router-dom';
import './App.css';
import './Landing.css';
import './TuViExperience.css';
import { API_BASE } from './apiBase';
import { STATE_TEXT } from './tuvi/vocabulary';
import { publicApiFailure } from './utils/publicApiFailure';
import BirthForm from './components/BirthForm';
import { EMPTY_BIRTH_INPUT, readBirthInput as readInput, hasBirthQuery, legacyBirthDefaults, birthQueryIssue, validateBirthInput, birthQuery } from './tuvi/birthInput';

const BirthHourPage = lazy(() => import('./features/birth-hour-comparison/BirthHourPage'));
const TuViWorkspace = lazy(() => import('./components/TuViWorkspace'));
const NumerologyPage = lazy(() => import('./numerology/NumerologyPage'));
const LuanGiai = lazy(() => import('./pages/Pages').then(m => ({ default: m.LuanGiai })));
const KienThuc = lazy(() => import('./pages/Pages').then(m => ({ default: m.KienThuc })));
const TaiLieu = lazy(() => import('./pages/Pages').then(m => ({ default: m.TaiLieu })));
const LienHe = lazy(() => import('./pages/Pages').then(m => ({ default: m.LienHe })));

function YinIcon() {
  return <svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true"><circle cx="50" cy="50" r="48" /><path className="yin-light" d="M50 2a48 48 0 0 1 0 96 24 24 0 0 0 0-48 24 24 0 0 1 0-48" /><circle cx="50" cy="26" r="7" /><circle className="yin-light" cx="50" cy="74" r="7" /></svg>;
}
function Landing({ form }) {
  return <div className="landing-page">
    <section className="landing-hero">
      <div className="hero-copy">
        <div className="section-kicker">MỘT KHOẢNG LẶNG ĐỂ HIỂU MÌNH</div>
        <h1>Hiểu mình hơn.<br /><em>Sống theo cách bạn.</em></h1>
        <p>Từ những vì sao đến những con số, mỗi góc nhìn mở ra một điều để suy ngẫm. Bắt đầu hành trình khám phá của riêng bạn.</p>
        <div className="hero-actions"><a className="primary-button" href="#lap-la-so">Khám phá lá số của bạn <span aria-hidden="true">→</span></a><a className="text-link" href="#hai-goc-nhin">Tìm góc nhìn phù hợp</a></div>
        <p className="hero-footnote">Không cần tài khoản · Bắt đầu từ ngày sinh</p>
      </div>
      <div className="hero-cosmos" aria-hidden="true">
        <div className="cosmos-ring ring-outer" /><div className="cosmos-ring ring-inner" />
        <span className="cosmos-star star-one">✦</span><span className="cosmos-star star-two">✧</span>
        <span className="cosmos-star star-three">✦</span><span className="cosmos-center"><YinIcon /></span>
        <span className="cosmos-number">9</span><span className="cosmos-caption">NHỮNG GÓC NHÌN, MỘT HÀNH TRÌNH</span>
      </div>
    </section>
    <section id="hai-goc-nhin" className="explore-section" aria-labelledby="explore-heading">
      <div className="landing-section-heading"><div><div className="section-kicker">CHỌN CÁCH BẠN KHÁM PHÁ</div><h2 id="explore-heading">Hai góc nhìn. Một chính bạn.</h2></div><p>Không cần có tất cả câu trả lời.<br />{' '}Chỉ cần bắt đầu bằng sự tò mò.</p></div>
      <div className="discipline-grid">
        <article className="discipline-card tuvi-card"><div className="discipline-art" aria-hidden="true"><span className="discipline-yin"><YinIcon /></span><span className="discipline-star">✧</span></div><span className="discipline-label">01 / TỬ VI</span><h3>Đọc những vì sao.<br />Mở thêm góc nhìn.</h3><p>Lập lá số từ ngày giờ sinh, khám phá 12 cung và tìm hiểu ý nghĩa của các sao.</p><a className="discipline-link" href="#lap-la-so">Lập lá số Tử Vi <span aria-hidden="true">→</span></a></article>
        <article className="discipline-card numbers-card"><div className="discipline-art number-composition" aria-hidden="true"><span>3</span><span>9</span><span>6</span></div><span className="discipline-label">02 / THẦN SỐ HỌC <span className="card-soon">Bản thử nghiệm</span></span><h3>Những con số.<br />Một câu chuyện riêng.</h3><p>Tính chỉ số, xem biểu đồ ngày sinh, chu kỳ cá nhân và mở lời luận gợi suy ngẫm.</p><Link className="discipline-link" to="/than-so-hoc">Khám phá không gian mới <span aria-hidden="true">→</span></Link></article>
      </div>
    </section>
    <section id="lap-la-so" className="landing-start" aria-labelledby="start-heading">
      <div className="start-copy"><div className="section-kicker">HÀNH TRÌNH BẮT ĐẦU Ở ĐÂY</div><h2 id="start-heading">Một ngày sinh.<br />Một lá số của riêng bạn.</h2><p>Điền vài thông tin để xem lá số. Sau đó, bạn có thể chạm vào tên sao hoặc cung để đọc thêm, in hoặc lưu lại khi muốn.</p><ol className="landing-steps"><li><span>01</span><div><h3>Nhập thông tin sinh</h3><p>Dùng ngày dương lịch và giờ sinh tại Việt Nam.</p></div></li><li><span>02</span><div><h3>Khám phá từng cung, từng sao</h3><p>Đọc theo nhịp của bạn, từ tổng quan đến chi tiết.</p></div></li><li><span>03</span><div><h3>Lưu lại góc nhìn của mình</h3><p>In lá số, tải JSON hoặc chia sẻ đường dẫn.</p></div></li></ol></div>
      {form}
    </section>
    <section className="landing-philosophy"><span aria-hidden="true">✧</span><p>Mỗi góc nhìn là một lời gợi mở.<br /><em>Bạn vẫn là người chọn hành trình.</em></p></section>
    <section className="landing-faq" aria-labelledby="faq-heading"><div><div className="section-kicker">TRƯỚC KHI BẮT ĐẦU</div><h2 id="faq-heading">Có thể bạn đang hỏi.</h2></div><div className="faq-list"><details><summary>Tôi nên nhập ngày âm hay ngày dương?</summary><p>Hãy nhập ngày sinh dương lịch. Công cụ sẽ chuyển sang âm lịch để lập lá số.</p></details><details><summary>Nếu tôi chưa biết chính xác giờ sinh?</summary><p>Vị trí cung và sao có thể thay đổi theo giờ sinh. Bạn nên xác nhận giờ sinh trước khi sử dụng kết quả để tham khảo.</p></details><details><summary>Thông tin sinh của tôi có được lưu không?</summary><p>API lập lá số không lưu ngày giờ sinh vào cơ sở dữ liệu. Đường dẫn chia sẻ chứa thông tin bạn nhập, vì vậy hãy cân nhắc trước khi gửi cho người khác.</p></details><details><summary>Thần Số Học đã sử dụng được chưa?</summary><p>Đã có bản thử nghiệm với 7 chỉ số, biểu đồ ngày sinh, chu kỳ cá nhân và lời luận biên tập tham khảo nguồn cộng đồng. Mỗi phần ghi rõ cách tính, căn cứ và giới hạn.</p></details></div></section>
  </div>;
}
function fragmentId(hash) {
  try { return hash ? decodeURIComponent(hash.slice(1)) : ''; } catch { return ''; }
}
function honorBirthFragment(hash, submitted) {
  return fragmentId(hash) === 'birth-details' && !submitted;
}
function canFocusResult(hash, submitted, routeHeading) {
  return !honorBirthFragment(hash, submitted) && (document.activeElement === document.body || document.activeElement === routeHeading || document.activeElement?.matches('button[type=submit]'));
}
function RouteFocusAndScroll({
  location,
  navigationType,
  normalizedPath,
  birthDetailsRef,
  routeHeadingRef,
  previousPathRef,
  previousFragmentLocationRef,
}) {
  useLayoutEffect(() => {
    const previous = previousFragmentLocationRef.current;
    previousFragmentLocationRef.current = { pathname: location.pathname, hash: location.hash };
    const changed = !previous || previous.pathname !== location.pathname || previous.hash !== location.hash;
    if (!changed || !location.hash || (previous && navigationType !== 'PUSH')) return;
    const id = fragmentId(location.hash);
    if (!id) return;
    if (normalizedPath === '/la-so' && id === 'birth-details' && birthDetailsRef.current) birthDetailsRef.current.open = true;
    document.getElementById(id)?.scrollIntoView();
  }, [location.pathname, location.hash, navigationType, normalizedPath, birthDetailsRef, previousFragmentLocationRef]);
  useLayoutEffect(() => {
    const changed = previousPathRef.current !== location.pathname;
    previousPathRef.current = location.pathname;
    if (!changed || navigationType !== 'PUSH' || location.hash) return;
    const heading = document.querySelector('main h1');
    if (!heading) return;
    heading.setAttribute('tabindex', '-1');
    routeHeadingRef.current = heading;
    window.scrollTo(0, 0);
    heading.focus({ preventScroll: true });
  }, [location.pathname, location.hash, navigationType, previousPathRef, routeHeadingRef]);
  return null;
}

const PAGE_TITLES = {
  '/': 'Chiêm nghiệm',
  '/la-so': 'Lá số Tử Vi · Chiêm nghiệm',
  '/so-sanh-gio-sinh': 'So sánh giờ sinh · Chiêm nghiệm',
  '/than-so-hoc': 'Thần số học · Chiêm nghiệm',
  '/luan-giai': 'Trạng thái luận giải · Chiêm nghiệm',
  '/kien-thuc': 'Hiểu cách đọc kết quả · Chiêm nghiệm',
  '/tai-lieu': 'Nguồn để đối chiếu · Chiêm nghiệm',
  '/lien-he': 'Góp ý cho dự án · Chiêm nghiệm',
};
function App() {
  const [params, setParams] = useSearchParams();
  const [draft, setDraft] = useState(() => ({ query: params.toString(), input: readInput(params) }));
  const [request, setRequest] = useState({ key: '', status: 'idle', error: '', result: null });
  const [retry, setRetry] = useState(0);
  const [comparisonBirth, setComparisonBirth] = useState(null);
  const sequence = useRef(0);
  const [formFeedback, setFormFeedback] = useState({ key: '', validationError: null, notice: '' });
  const requestError = useRef(null);
  const resultHeading = useRef(null);
  const birthDetails = useRef(null);
  const birthFragmentSubmitted = useRef(false);
  const routeHeading = useRef(null);
  const editingBirthDetails = () => birthDetails.current?.contains(document.activeElement) && !document.activeElement.matches('button[type=submit]');
  const focusedRequest = useRef('');
  const navigate = useNavigate();
  const location = useLocation();
  // Use the same decoded, case-insensitive route matching as the rendered routes.
  const homeMatch = useMatch('/');
  const chartMatch = useMatch('/la-so');
  const comparisonMatch = useMatch('/so-sanh-gio-sinh');
  const numerologyMatch = useMatch('/than-so-hoc');
  const readingsMatch = useMatch('/luan-giai');
  const knowledgeMatch = useMatch('/kien-thuc');
  const sourcesMatch = useMatch('/tai-lieu');
  const contactMatch = useMatch('/lien-he');
  const normalizedPath = chartMatch ? '/la-so' : comparisonMatch ? '/so-sanh-gio-sinh' : numerologyMatch ? '/than-so-hoc'
    : readingsMatch ? '/luan-giai' : knowledgeMatch ? '/kien-thuc'
      : sourcesMatch ? '/tai-lieu' : contactMatch ? '/lien-he' : homeMatch ? '/' : '';
  useLayoutEffect(() => {
    document.title = PAGE_TITLES[normalizedPath] ?? 'Trang chưa có nội dung · Chiêm nghiệm';
  }, [normalizedPath]);
  const fragment = useRef(location.hash);
  useLayoutEffect(() => { fragment.current = location.hash; birthFragmentSubmitted.current = false; }, [location.hash]);
  const navigationType = useNavigationType();
  const previousPath = useRef(location.pathname);
  const previousFragmentLocation = useRef(null);
  const isNumerology = normalizedPath === '/than-so-hoc';
  const onChartPage = normalizedPath === '/la-so';
  useEffect(() => {
    let robots = document.querySelector('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement('meta');
      robots.setAttribute('name', 'robots');
      document.head.appendChild(robots);
    }
    robots.setAttribute('content', onChartPage ? 'noindex, nofollow' : 'index, follow');
    const origin = import.meta.env.VITE_SITE_ORIGIN;
    const canonicalOrigin = typeof origin === 'string' && /^https:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(origin) ? origin : '';
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonicalOrigin) {
      canonical?.remove();
      return;
    }
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', `${canonicalOrigin}${location.pathname}`);
  }, [location.pathname, onChartPage]);
  const hasQuery = hasBirthQuery(params);
  const query = params.toString();
  const routeKey = `${location.pathname}?${query}`;
  const validationError = formFeedback.key === routeKey ? formFeedback.validationError : null;
  const formNotice = formFeedback.key === routeKey ? formFeedback.notice : '';
  const input = draft.query === query ? draft.input : readInput(params);
  const setInput = value => { setFormFeedback({ key: routeKey, validationError: null, notice: '' }); setDraft({ query, input: value }); };
  const requestKey = `${query}:${retry}`;
  const queryError = hasQuery && onChartPage ? birthQueryIssue(params) : null;
  const status = !onChartPage || !hasQuery ? 'idle'
    : queryError ? 'error'
    : request.key !== requestKey ? 'loading'
    : request.status;
  const error = !onChartPage || !hasQuery ? '' : (queryError?.message || request.error);
  const result = request.result;
  useEffect(() => {
    const id = ++sequence.current;
    if (!hasQuery || !onChartPage) return undefined;
    const birth = readInput(new URLSearchParams(query));
    const invalid = birthQueryIssue(new URLSearchParams(query));
    if (invalid) return undefined;
    const controller = new AbortController();
    fetch(`${API_BASE}/api/charts/generate`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(birth), signal: controller.signal })
      .then(async response => {
        const body = await response.json().catch(() => null);
        if (sequence.current !== id) return;
        if (!response.ok || !body) {
          setRequest({ key: requestKey, status: 'error', result: null, error: publicApiFailure(response, body).message });
          return;
        }
        setRequest({ key: requestKey, status: 'ready', error: '', result: { chart: body, input: birth, query } });
      }).catch(err => {
        if (err.name === 'AbortError' || sequence.current !== id) return;
        setRequest({ key: requestKey, status: 'error', result: null, error: publicApiFailure({ status: 0 }).message });
      });
    return () => controller.abort();
  }, [query, hasQuery, onChartPage, requestKey]);
  const submit = e => {
    e.preventDefault();
    const invalid = validateBirthInput(input);
    setFormFeedback(invalid ? { key: routeKey, validationError: invalid, notice: '' } : { key: '', validationError: null, notice: '' });
    if (invalid) {
      e.currentTarget.querySelector('[role="alert"]')?.focus();
      return;
    }
    const next = birthQuery(input);
    birthFragmentSubmitted.current = true;
    if (onChartPage && birthDetails.current) birthDetails.current.open = false;
    if (onChartPage) {
      if (next.toString() === query) setRetry(value => value + 1);
      else setParams(next);
    } else navigate(`/la-so?${next}`);
  };
  const rememberComparisonBirth = ({ day, month, year, gender }) => setComparisonBirth({ day, month, year, gender });
  const form = <BirthForm comparisonLink={<Link className="text-link" to="/so-sanh-gio-sinh" onClick={() => rememberComparisonBirth(input)}>Bạn chưa chắc giờ sinh? So sánh lá số theo giờ sinh</Link>} input={input} onChange={setInput} onSubmit={submit} onReset={() => { setDraft({ query, input: { ...EMPTY_BIRTH_INPUT } }); setFormFeedback({ key: routeKey, validationError: null, notice: 'Đã xóa bản nhập. Nhập lại các mục bắt buộc để lập lá số.' }); }} loading={onChartPage && status === 'loading'} validationError={validationError} invalidField={queryError?.field} legacyDefaults={legacyBirthDefaults(params)} notice={formNotice} />;
  const current = result?.query === query && status === 'ready' ? result : null;
  // The committed URL, never the editable draft or an old response, describes the pending chart.
  const hasSummary = onChartPage && hasQuery && !queryError;
  const summary = hasSummary ? { input: current?.input ?? readInput(new URLSearchParams(query)) } : null;
  useLayoutEffect(() => {
    if (!onChartPage || !birthDetails.current) return;
    if (!hasSummary || status === 'error' || honorBirthFragment(fragment.current, birthFragmentSubmitted.current)) birthDetails.current.open = true;
    else if (!editingBirthDetails()) birthDetails.current.open = false;
    // Keep an explicit user opening intact when loading changes to success or error.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onChartPage, query, hasSummary]);
  useLayoutEffect(() => {
    if (onChartPage && status === 'error' && birthDetails.current) birthDetails.current.open = true;
  }, [onChartPage, status]);
  useEffect(() => {
    if (!onChartPage || !current || focusedRequest.current === request.key) return;
    focusedRequest.current = request.key;
    if (canFocusResult(fragment.current, birthFragmentSubmitted.current, routeHeading.current)) resultHeading.current?.focus();
  }, [current, request.key, onChartPage]);
  useEffect(() => {
    if (onChartPage && status === 'error' && canFocusResult(fragment.current, birthFragmentSubmitted.current, routeHeading.current)) requestError.current?.focus();
  }, [status, error, request.key, onChartPage]);
  return <div className={`app-container${isNumerology ? ' theme-numbers' : ''}`}>
    <a className="skip-link" href="#main-content">Đến nội dung chính</a>
    <header className="site-nav">
      <Link to="/" className="brand"><span className="brand-symbol" aria-hidden="true">✧</span><span>Chiêm nghiệm</span></Link>
      <nav className="landing-menu" aria-label="Chọn lĩnh vực">
        <NavLink to="/" end>Tử Vi</NavLink>
        <NavLink to="/than-so-hoc">Thần Số Học</NavLink>
        <NavLink to="/kien-thuc">Kiến thức</NavLink>
        <NavLink to="/tai-lieu">Tài liệu</NavLink>
      </nav>
      <NavLink className="nav-cta" to="/la-so" end>Lập lá số <span aria-hidden="true">→</span></NavLink>
    </header>
    <div className="app-workspace">
      <main id="main-content" className="app-main"><Suspense fallback={<p role="status">Đang tải…</p>}><RouteFocusAndScroll
        location={location}
        navigationType={navigationType}
        normalizedPath={normalizedPath}
        birthDetailsRef={birthDetails}
        routeHeadingRef={routeHeading}
        previousPathRef={previousPath}
        previousFragmentLocationRef={previousFragmentLocation}
      /><Routes>
        <Route path="/" element={<Landing form={form} />} />
        <Route path="/la-so" element={<><section className="results-heading"><div><div className="section-kicker">KHÔNG GIAN TỬ VI</div><h1>Lá số của bạn</h1><p>Chạm tên sao để xem ý nghĩa. Chạm tên cung để khám phá.</p></div><Link className="text-link" to="/">← Về trang bắt đầu</Link></section><nav className="tuvi-flow-nav" aria-label="Điều hướng lá số"><a href="#birth-details" onClick={() => { birthFragmentSubmitted.current = false; if (birthDetails.current) birthDetails.current.open = true; }}>Thông tin sinh</a><a href="#chart-results">Kết quả lá số</a><Link to="/so-sanh-gio-sinh" onClick={() => rememberComparisonBirth(summary?.input ?? input)}>So sánh giờ sinh</Link>{current && <a href="#eleven-layer-hub">11 tầng đọc</a>}</nav><div className={`results-layout tuvi-results-layout${summary ? ' has-chart' : ''}`}><div className="input-column" id="birth-details"><details ref={birthDetails} className={summary ? "birth-edit" : undefined} open><summary hidden={!summary}>{summary && <><span>Thông tin sinh</span><strong>{summary.input.day}/{summary.input.month}/{summary.input.year} dương lịch · {String(summary.input.hour).padStart(2, '0')}:00 · {summary.input.gender === 1 ? 'Nam' : 'Nữ'}</strong><span className="birth-edit-action">Chỉnh sửa thông tin</span></>}</summary>{form}</details></div><section id="chart-results" className="result-column" aria-label="Kết quả lá số" aria-busy={status === 'loading'}>{current && <h2 className="tuvi-result-title" tabIndex={-1} ref={resultHeading}>Lá số đã sẵn sàng</h2>}{status === 'loading' && <div className="result-message" role="status"><span className="loading-orbit"><YinIcon /></span><h2>Đang lập lá số của bạn</h2><p>Chờ một chút, các cung và sao đang được sắp xếp.</p></div>}{status === 'error' && <div className="result-message error-message" role="alert" tabIndex={-1} ref={requestError}><h2>Chưa thể lập lá số</h2><p>{error}</p>{!queryError && <button className="primary-button" onClick={() => setRetry(value => value + 1)}>Thử lại</button>}</div>}{!hasQuery && <div className="result-message"><h2>Bắt đầu với thông tin sinh</h2><p>Điền biểu mẫu và chọn “Lập Lá Số” để xem kết quả.</p></div>}{current && <Suspense fallback={<p role="status">Đang tải…</p>}><TuViWorkspace chartData={current.chart} userInfo={current.input} /></Suspense>}</section></div></>} />
        <Route path="/so-sanh-gio-sinh" element={<BirthHourPage prefill={comparisonBirth} onResetPrefill={() => setComparisonBirth(null)} />} />
        <Route path="/than-so-hoc" element={<NumerologyPage />} /><Route path="/luan-giai" element={<LuanGiai />} /><Route path="/kien-thuc" element={<KienThuc />} /><Route path="/tai-lieu" element={<TaiLieu />} /><Route path="/lien-he" element={<LienHe />} /><Route path="*" element={<div className="result-message"><h1>Trang chưa có nội dung</h1><Link className="text-link" to="/">Về trang bắt đầu →</Link></div>} />
      </Routes></Suspense></main><footer className="app-footer"><span>© {new Date().getFullYear()} Chiêm nghiệm</span><p>Nội dung mang tính tham khảo, không thay thế quyết định của bạn.</p><Link className="text-link" to="/lien-he">Góp ý cho dự án</Link></footer>
    </div>
  </div>;
}
export default App;
