import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDuration, iranClock } from '../lib/prayerTimes';
import { toPersianDigits } from '../lib/persianDate';
import { calendarLunarDate, officialLunarDate } from '../data/officialLunarDates';
import { hijriLabel, solarLabel } from '../lib/dateLabels';
import { dayTiles, dayTrack } from '../lib/dayTrack';
import { minutesAt, placeLabel, timesFor, usePlace } from '../lib/place';
import { CityPicker, PrayerTimesSource } from '../components/PrayerTimes';
import { LocationIcon } from '../components/icons';
import { SkyPage } from '../components/SkyPage';
import { DayTrack } from '../components/DayTrack';
import './LandingPage.css';
import './PrayerTimesPage.css';
import { ClientOnly } from '../components/ClientOnly';

const TITLE = 'اوقات شرعی امروز';
const LUNAR_NOTE = 'تاریخ قمری محاسبه‌ای است و ممکن است با تقویم رسمی (رؤیت هلال) یک روز اختلاف داشته باشد.';

function PrayerTimesPageView() {
  const { place, selectCity, useMyLocation, locationError, cities } = usePlace();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(interval);
  }, []);

  const iranDate = iranClock(now);
  const displayDate = place.kind === 'city'
    ? new Date(iranDate.year, iranDate.month - 1, iranDate.day, 12)
    : now;
  const times = timesFor(place, now);
  const nowMinutes = minutesAt(place, now);
  const track = dayTrack(times, nowMinutes);
  const { next } = track;

  const hero = (
    <>
      <div className="sky-hero__bar">
        <CityPicker cities={cities} value={place.kind === 'city' ? place.city.slug : ''} onChange={selectCity} />
        <span className="sky-pill">{hijriLabel(displayDate, calendarLunarDate(displayDate))}</span>
      </div>
      <div className="next-prayer">
        <p className="next-prayer__date">{solarLabel(displayDate)}</p>
        {(!next.tomorrow || !times.midnight || times.tomorrowFajr) ? (
          <>
            <p className="next-prayer__line">
              <span className="next-prayer__name">{next.shortLabel}</span>
              <span className="next-prayer__time" dir="ltr">{toPersianDigits(next.time)}</span>
            </p>
            <p className="next-prayer__left" aria-live="polite">
              {next.label}{next.tomorrow && ' فردا'}، {formatDuration(next.minutesLeft)} دیگر
            </p>
          </>
        ) : <p className="next-prayer__left">جدول رسمی فردا در دسترس نیست.</p>}
      </div>
      <DayTrack track={track} />
    </>
  );

  return (
    <SkyPage title={TITLE} hero={hero}>
      <ul className="prayer-tiles" aria-label="اوقات امروز">
        {dayTiles(times, nowMinutes).map(({ key, label, time, state }) => (
          <li key={key} className={`prayer-tile sky-card is-${state}`}>
            <span className="prayer-tile__label">
              {label}
              {state === 'next' && <span className="prayer-next-label">بعدی</span>}
            </span>
            <span className="prayer-tile__time" dir="ltr">{toPersianDigits(time)}</span>
          </li>
        ))}
      </ul>
      <div className="prayer-place sky-card">
        <span className="prayer-place__label">
          {placeLabel(place)}
          {locationError && ' — دسترسی به موقعیت مکانی داده نشد'}
        </span>
        <button type="button" className="prayer-place__location" onClick={useMyLocation}>
          <LocationIcon />
          موقعیت من
        </button>
      </div>
      <p className="prayer-times-page__note">
        <PrayerTimesSource official={!!times.midnight} /> {!officialLunarDate(displayDate) && LUNAR_NOTE} اوقات شهرهای دیگر را در <Link to="/prayer-times">اوقات شرعی شهرهای ایران</Link> ببینید.
      </p>
    </SkyPage>
  );
}

export function PrayerTimesPage() {
  return (
    <ClientOnly
      fallback={
        <SkyPage title={TITLE} hero={<div className="sky-placeholder" aria-hidden="true" />}>
          <div className="sky-placeholder--ground" aria-hidden="true" />
        </SkyPage>
      }
    >
      <PrayerTimesPageView />
    </ClientOnly>
  );
}
