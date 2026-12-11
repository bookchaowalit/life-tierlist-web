import Link from 'next/link';
import TierBoard from '@/app/tier-board';
import { DEFAULT_TIERS, TIER_FILLS } from '@/lib/tierlist';
import { site } from '@/lib/site';

/** Logo mark: a tiny tier board, three ranked rows on an ink tile. Drawn, decorative. */
function LogoMark() {
  const rows = [
    { y: 5, w: 15, fill: TIER_FILLS.S },
    { y: 13, w: 11, fill: TIER_FILLS.A },
    { y: 21, w: 7, fill: TIER_FILLS.B },
  ];
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" width="36" height="36" className="shrink-0">
      <rect x="1" y="1" width="30" height="30" rx="7" fill="#ffffff" />
      {rows.map((r) => (
        <g key={r.y}>
          <rect x="5" y={r.y} width="6" height="6" rx="1.5" fill={r.fill} stroke="#131629" strokeWidth="1.5" />
          <rect x="13" y={r.y + 1} width={r.w} height="4" rx="2" fill="#131629" />
        </g>
      ))}
    </svg>
  );
}

export default function Home() {
  return (
    <>
      <header className="site-header">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link href="/" className="font-tile inline-flex min-h-11 items-center gap-2.5 text-2xl uppercase text-white no-underline">
            <LogoMark />
            {site.name}
          </Link>
          <a href="https://github.com/bookchaowalit/life-tierlist-web" className="inline-flex min-h-11 items-center px-2 font-semibold text-white">
            โค้ด
          </a>
        </div>
      </header>
      <main id="main-content" className="mx-auto max-w-5xl px-4 py-4 sm:px-6 sm:py-12">
        <section aria-labelledby="hero-title" className="flex items-center justify-between gap-8">
          <div className="max-w-2xl">
            <p className="text-sm font-bold text-accent">{site.thaiName}</p>
            <h1 id="hero-title" className="mt-1 font-serif text-xl font-bold sm:mt-2 sm:text-4xl">
              {site.promise}
            </h1>
            <p className="mt-3 hidden text-fg-muted sm:block">{site.description}</p>
          </div>
          {/* Signature: the S-D tiles pinned to the wall, decorative only. */}
          <div aria-hidden="true" className="hero-tiles hidden shrink-0 gap-2 md:flex">
            {DEFAULT_TIERS.map((t) => (
              <span key={t} className="tile font-tile" style={{ background: TIER_FILLS[t] }}>
                {t}
              </span>
            ))}
          </div>
        </section>
        <div className="mt-4 sm:mt-8">
          <TierBoard />
        </div>
      </main>
      <footer className="mt-12 border-t-2 border-[var(--color-ink)] bg-surface">
        <details className="mx-auto max-w-5xl px-4 pt-3 text-sm text-fg-muted sm:px-6">
          <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-fg">ความเป็นส่วนตัวและรายงานข้อผิดพลาด</summary>
          <p className="mt-1 max-w-2xl pb-2">
            รายการที่คุณจัดอันดับเก็บในเบราว์เซอร์นี้เท่านั้น ไม่ส่งขึ้นเซิร์ฟเวอร์ของเว็บนี้ และไม่มีบัญชีผู้ใช้
            เมื่อแอปเกิดข้อผิดพลาดและเปิดใช้ Sentry (บริการรายงานข้อผิดพลาด) แอปส่งเฉพาะรายงานข้อผิดพลาดทางเทคนิคเพื่อแก้บั๊ก
            ไม่ส่งข้อมูลส่วนตัว ไม่ส่งรายการที่คุณจัดอันดับ และไม่เปิดการติดตามการใช้งานหรือการบันทึกหน้าจอ
          </p>
        </details>
        <nav aria-label="ลิงก์ท้ายหน้า" className="mx-auto flex max-w-5xl flex-wrap gap-x-4 px-4 py-4 text-sm text-fg-muted sm:px-6">
          <a href="https://bookchaowalit.com/" className="inline-flex min-h-11 items-center">bookchaowalit.com</a>
          <a href="https://bookchaowalit.com/privacy" className="inline-flex min-h-11 items-center">ความเป็นส่วนตัว</a>
          <a href="https://monitor.bookchaowalit.com/" className="inline-flex min-h-11 items-center">สถานะระบบ</a>
          <a href="mailto:bookchaowalit.work@gmail.com" className="inline-flex min-h-11 items-center">ติดต่อ</a>
        </nav>
      </footer>
    </>
  );
}
