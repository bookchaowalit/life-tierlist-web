import Link from 'next/link';
import TierBoard from '@/app/tier-board';
import { site } from '@/lib/site';

export default function Home() {
  return (
    <>
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link href="/" className="inline-flex min-h-11 items-center font-serif text-lg font-bold text-fg no-underline">
            {site.name}
          </Link>
          <a href="https://github.com/bookchaowalit/life-tierlist-web" className="inline-flex min-h-11 items-center px-2 text-fg">
            โค้ด
          </a>
        </div>
      </header>
      <main id="main-content" className="mx-auto max-w-5xl px-4 py-4 sm:px-6 sm:py-12">
        <section aria-labelledby="hero-title" className="max-w-2xl">
          <p className="text-sm font-semibold text-accent">{site.thaiName}</p>
          <h1 id="hero-title" className="mt-1 font-serif text-xl font-bold sm:mt-2 sm:text-4xl">
            {site.promise}
          </h1>
          <p className="mt-3 hidden text-fg-muted sm:block">{site.description}</p>
        </section>
        <div className="mt-4 sm:mt-8">
          <TierBoard />
        </div>
      </main>
      <footer className="mt-12 border-t border-border">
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
