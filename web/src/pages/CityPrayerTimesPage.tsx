import { Link, NavLink, useParams } from 'react-router-dom';
import { ClientOnly } from '../components/ClientOnly';
import { PublicLayout } from '../components/SiteChrome';
import { PrayerTimesSource, PrayerTimesTable } from '../components/PrayerTimes';
import { cities, cityBySlug, type City } from '../data/cities';
import { minutesAt, timesFor } from '../lib/place';
import { NotFoundPage } from './NotFoundPage';
import { PrayerMonthLinks } from './PrayerMonthPage';
import './LandingPage.css';

function CityList({ current }: { current?: string }) {
  return (
    <ul className="ti-city-grid">
      {cities.map((city) => (
        <li key={city.slug}>
          <NavLink to={`/prayer-times/${city.slug}`} aria-current={city.slug === current ? 'page' : undefined}>
            {city.name}
          </NavLink>
        </li>
      ))}
    </ul>
  );
}

function TodayFor({ city }: { city: City }) {
  const now = new Date();
  const place = { kind: 'city', city } as const;
  const times = timesFor(place, now);
  return (
    <>
      <PrayerTimesTable times={times} nowMinutes={minutesAt(place, now)} />
      <p className="ti-note"><PrayerTimesSource official={!!times.midnight} /> ساعت‌ها به وقت رسمی ایران‌اند.</p>
    </>
  );
}

export function CityPrayerTimesPage() {
  const city = cityBySlug(useParams().city);
  if (!city) return <NotFoundPage />;
  return (
    <PublicLayout>
      <main className="ti-main ti-main--narrow">
        <h1 className="ti-page-title">اوقات شرعی {city.name}</h1>
        <section className="ti-card ti-prayer glass" aria-label={`اوقات شرعی امروز ${city.name}`}>
          <h2 className="ti-card__title">امروز به افق {city.name}</h2>
          <ClientOnly fallback={<div className="ti-placeholder ti-placeholder--table" aria-hidden="true" />}>
            <TodayFor city={city} />
          </ClientOnly>
        </section>
        <PrayerMonthLinks city={city} />
        <section className="ti-about glass" aria-labelledby="cities-title">
          <h2 id="cities-title" className="ti-card__title">شهرهای دیگر</h2>
          <CityList current={city.slug} />
        </section>
      </main>
    </PublicLayout>
  );
}

export function PrayerTimesIndexPage() {
  return (
    <PublicLayout>
      <main className="ti-main ti-main--narrow">
        <h1 className="ti-page-title">اوقات شرعی شهرهای ایران</h1>
        <section className="ti-about glass" aria-labelledby="cities-title">
          <h2 id="cities-title" className="ti-card__title">شهر خود را انتخاب کنید</h2>
          <CityList />
        </section>
        <article className="ti-about glass">
          <h2>منبع اوقات شرعی</h2>
          <p>
            برای روزهای تحت پوشش، اوقات شرعی مراکز استان‌ها از <PrayerTimesSource official /> خوانده می‌شود.
            برای شهرهای دیگر می‌توانید در <Link to="/app/prayer-times">صفحهٔ اوقات شرعی</Link> از موقعیت مکانی خود استفاده کنید.
          </p>
        </article>
      </main>
    </PublicLayout>
  );
}
