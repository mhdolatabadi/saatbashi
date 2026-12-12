import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClientOnly } from '../components/ClientOnly';
import { toPersianDigits } from '../lib/persianDate';
import { solarLabel } from '../lib/dateLabels';
import { demoTimeToday, timeAwarenessAt } from '../lib/timeAwareness';
import './TimeAwarenessLab.css';

const PATH = 'M 195 36 C 375 77 363 210 197 224 C 18 235 23 377 197 405 C 359 441 382 550 196 594';

function formatDigital(date: Date): string {
  const part = (n: number) => String(n).padStart(2, '0');
  return toPersianDigits(part(date.getHours()) + ':' + part(date.getMinutes()) + ':' + part(date.getSeconds()));
}

/** Experimental foreground-only page; no outside-app sensing or permission requests. */
function LiveExperience() {
  const [actualTime, setActualTime] = useState(() => new Date());
  const [demoMode, setDemoMode] = useState(false);
  const [demoMinute, setDemoMinute] = useState(8 * 60);
  const [explain, setExplain] = useState(false);
  const path = useRef<SVGPathElement>(null);
  const [pathLength, setPathLength] = useState(0);
  const [nowPoint, setNowPoint] = useState({ x: 195, y: 36 });

  useEffect(() => {
    const update = () => setActualTime(new Date());
    const id = window.setInterval(update, 1000);
    window.addEventListener('focus', update);
    window.addEventListener('pageshow', update);
    document.addEventListener('visibilitychange', update);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('focus', update);
      window.removeEventListener('pageshow', update);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  const now = demoMode ? demoTimeToday(actualTime, Math.floor(demoMinute / 60), demoMinute % 60) : actualTime;
  const state = timeAwarenessAt(now);
  const percent = Math.floor(state.dayProgress * 100);

  useEffect(() => {
    if (!path.current) return;
    const length = path.current.getTotalLength();
    setPathLength(length);
    const pt = path.current.getPointAtLength(length * state.dayProgress);
    setNowPoint({ x: pt.x, y: pt.y });
  }, [state.dayProgress]);

  const quarterMinutes = Math.floor(state.quarterProgress * 15);
  return (
    <main className="awareness" dir="rtl">
      <div className="awareness__mist awareness__mist--a" aria-hidden="true" />
      <div className="awareness__mist awareness__mist--b" aria-hidden="true" />
      <header className="awareness__top">
        <Link className="awareness__brand" to="/">ساعت‌باشی</Link>
        <span className="awareness__experiment">پریویوی زمان‌آگاهی</span>
      </header>

      <div className="awareness__columns">
        <section className="awareness__narrative" aria-label="لحظهٔ جاری">
          <p className="awareness__date">{solarLabel(now)}</p>
          <h1 className="awareness__clock" dir="ltr">{formatDigital(now)}</h1>
          <p className="awareness__subtitle">همین لحظه در حال گذشتن است.</p>

          <div className="awareness__minute" aria-label={'از این دقیقه ' + toPersianDigits(Math.floor(state.secondProgress * 60)) + ' ثانیه گذشته'}>
            <div className="awareness__minute-fill" style={{ width: (state.secondProgress * 100) + '%' }} />
          </div>
          <div className="awareness__minute-captions">
            <span>ثانیه‌های این دقیقه</span>
            <span>{toPersianDigits(Math.floor(state.secondProgress * 60))} / ۶۰</span>
          </div>

          <div className="awareness__quarter" aria-label={'دقیقهٔ ' + toPersianDigits(quarterMinutes + 1) + ' از چرخهٔ ۱۵ دقیقه‌ای'}>
            {Array.from({ length: 15 }, (_, i) =>
              <span key={i} className={i < quarterMinutes ? 'is-past' : i === quarterMinutes ? 'is-now' : ''} />
            )}
          </div>
          <div className="awareness__minute-captions">
            <span>چرخهٔ ۱۵ دقیقه‌ای</span>
            <span>{toPersianDigits(quarterMinutes)} دقیقه گذشته</span>
          </div>
        </section>

        <section className="awareness__flow" aria-label={'جایگاه اکنون: ' + toPersianDigits(percent) + ' درصد امروز سپری شده'}>
          <svg className="awareness__curve" viewBox="0 0 400 630" role="img" aria-hidden="true">
            <defs>
              <linearGradient id="aware-path" x1="0" x2="1" y1="0" y2="1">
                <stop offset="0" stopColor="#b5a8e7" />
                <stop offset="0.54" stopColor="#edb7b0" />
                <stop offset="1" stopColor="#b2b9ee" />
              </linearGradient>
              <filter id="aware-glow"><feGaussianBlur stdDeviation="7" /></filter>
            </defs>
            <path ref={path} d={PATH} fill="none" stroke="#b7a9d8" strokeWidth="3" opacity=".28" strokeLinecap="round" />
            <path d={PATH} fill="none" stroke="url(#aware-path)" strokeWidth="19" strokeLinecap="round" opacity=".34" filter="url(#aware-glow)"
              strokeDasharray={(pathLength * state.dayProgress) + ' ' + Math.max(1, pathLength)} />
            <path d={PATH} fill="none" stroke="url(#aware-path)" strokeWidth="5" strokeLinecap="round"
              strokeDasharray={(pathLength * state.dayProgress) + ' ' + Math.max(1, pathLength)} />
            <circle cx={nowPoint.x} cy={nowPoint.y} r="25" fill="#ffce87" opacity=".45" filter="url(#aware-glow)" />
            <circle cx={nowPoint.x} cy={nowPoint.y} r="11" fill="#fff9e8" stroke="#f1cd9b" strokeWidth="3" />
            <text x={nowPoint.x < 260 ? nowPoint.x + 23 : nowPoint.x - 23} y={nowPoint.y - 20}
              textAnchor={nowPoint.x < 260 ? 'start' : 'end'} fontSize="16" fontWeight="600" fill="#6b5376">اکنون</text>
          </svg>
          <div className="awareness__day-caption">
            <span>{toPersianDigits(percent)}٪ از امروز گذشته</span>
            <button type="button" className="awareness__explain" onClick={() => setExplain(v => !v)} aria-expanded={explain}>
              {explain ? 'بستن توضیح' : 'این چه چیزی را نشان می‌دهد؟'}
            </button>
          </div>
          {explain && <p className="awareness__explanation">رد نور، زمان سپری‌شدهٔ امروز است و خط کم‌رنگ، زمان پیش رو. این تصویر میزان تمرکز یا اتلاف وقت را اندازه نمی‌گیرد.</p>}
        </section>
      </div>

      <section className="awareness__controls" aria-label="آزمایش گذر زمان">
        <div className="awareness__controls-heading">
          <h2>زمان را جابه‌جا کن</h2>
          <button type="button" onClick={() => { setDemoMode(false); setActualTime(new Date()); }}
            disabled={!demoMode}>بازگشت به اکنون واقعی</button>
        </div>
        <input aria-label="ساعت شبیه‌سازی‌شده" type="range" min="0" max="1439" step="1"
          value={demoMode ? demoMinute : now.getHours() * 60 + now.getMinutes()}
          onChange={e => { setDemoMode(true); setDemoMinute(Number(e.target.value)); }} />
        <div className="awareness__ticks"><span>۰۰:۰۰</span><span>۰۶:۰۰</span><span>۱۲:۰۰</span><span>۱۸:۰۰</span><span>۲۴:۰۰</span></div>
        <p>این فقط یک نمایش آزمایشی در مرورگر است؛ در برنامه‌های دیگر تلنگر یا لرزش ارسال نمی‌کند.</p>
      </section>
      <nav className="awareness__bottom" aria-label="راه‌های دیگر">
        <Link to="/">صفحهٔ فعلی ساعت‌باشی</Link><Link to="/app/calendar">تقویم</Link>
      </nav>
    </main>
  );
}

export function TimeAwarenessLab() {
  return <ClientOnly fallback={<main className="awareness" dir="rtl" aria-label="پیش‌نمایش زمان‌آگاهی"><h1 className="sr-only">پیش‌نمایش زمان‌آگاهی ساعت‌باشی</h1></main>}>
    <LiveExperience />
  </ClientOnly>;
}
