# DESIGN

Floor: [ADR-0007 design floor 1.0.0](https://github.com/bookchaowalit/architecture-docs/blob/main/design-floor/FLOOR.md) — WCAG 2.2 AA, ตรวจโดย `design-floor` job ใน CI

## Identity

กำแพงจัดอันดับสนุก ๆ แบบกระดานเกม: พื้นฟ้าเทาเย็นมีเส้นตารางจาง ๆ ขอบหมึกดำหนา เงาแข็งเยื้องแบบบล็อก และแผ่นป้าย S–D สีจัดเป็นพระเอกของหน้า

- **Fonts:** หัวเรื่องไทย Noto Serif Thai (หัวกลม) / เนื้อหา Noto Sans Thai / ตัวอักษรแถว S–D, ชื่อเว็บ: Noto Sans Thai น้ำหนัก 900 แกน `wdth` 75 (คลาส `.font-tile`) ทั้งหมดผ่าน `next/font/local` ไม่มีฟอนต์ใหม่
- **Signature:** แผ่นป้ายแถว S–D ตัวอักษรใหญ่หนา ขอบหมึก บนกระดานขอบ 3 px เงาแข็ง; แถวป้าย S–D เอียงเล็กน้อยข้างหัวข้อ (จอ ≥ 768 px, ตกแต่งเท่านั้น); โลโก้เป็น SVG กระดานจิ๋ว 3 แถว (S/A/B) บนแถบหัวสีหมึก
- **Shapes:** การ์ด `.wall-card` ขอบหมึก 2 px มุม 14 px เงา `4px 4px 0` ไม่ใช้เงานุ่มกว้าง; ปุ่มหลัก/รอง และของในแถว (`.chip`) ขอบหมึก 2 px เงา `2px 2px 0` กดแล้วยุบลง; แท็บที่เปิดอยู่พื้นหมึก เงาน้ำเงิน

## Tokens

Vendored `app/design-floor/tokens.css` (`css-vars` 1.0.0) และ `app/design-floor/tailwind/v4.css` (`tailwind-v4` 1.0.0) แก้ไม่ได้ ค่าของแอปนี้อยู่ใน `app/app-theme.css`:

| Token | ค่า | contrast / หมายเหตุ |
|---|---|---|
| `--color-bg` | `#edf0f7` | พื้นกำแพง + เส้นตาราง `--color-wall-line` `#dde2ee` ทุก 32 px |
| `--color-surface` | `#ffffff` | การ์ด กระดาน |
| `--color-fg` / `--color-ink` | `#131629` | ข้อความหลัก 15.7:1 บน bg, 17.9:1 บน surface; ขอบและเงาแข็งทุกชิ้น |
| `--color-fg-muted` | `#4a5068` | 7.0:1 บน bg, 8.0:1 บน surface |
| `--color-accent` / `--color-focus` | `#2443d6` | ปุ่มหลัก ของที่เลือก focus ring; ขาวบนน้ำเงิน 7.4:1, บน bg 6.5:1 |
| `--color-accent-hover` | `#1a32a8` | ขาวบนสีนี้ 10.2:1 |
| `--color-accent-fg` | `#ffffff` | |
| `--color-border` | `#cfd5e4` | เส้นตกแต่งเท่านั้น |
| `--color-border-strong` | `#6b7290` | 4.7:1 บน surface, 4.2:1 บน bg (WCAG 1.4.11) |
| `--color-danger` | `#b42318` | 6.6:1 บน surface; token จาก design floor |
| `--color-danger-tint` | `#fef3f2` | พื้น hover/active ของปุ่มลบ |
| `--color-success` | `#127a3e` | 5.4:1 บน surface, 4.8:1 บน bg |
| แถบหัว `.site-header` | พื้น `#131629` ตัวขาว 17.9:1 | focus ring ในแถบหัวเป็น `#ffd21f` (12.3:1 บนหมึก) |
| `--font-sans` / `--font-serif` | Noto Sans Thai (100–900) / Noto Serif Thai ผ่าน `next/font/local` | |

Line-height: ทุกขนาด text ของ Tailwind ใช้ `--leading-thai` (1.7) หรือ `--leading-thai-heading` (1.35) แทนค่า default (`app/globals.css`)

Dark mode: ไม่มี (เพิ่มได้ด้วย `data-theme="dark"` ตาม `tailwind/v4.css`) Motion: การยุบ/ยกของปุ่มและชิ้นของใช้ transition สั้น ปิดเมื่อ `prefers-reduced-motion` Waivers: ไม่มี

## Tier fills

สีแผ่นป้ายแถว (`lib/tierlist.ts` `TIER_FILLS`) ข้อความเป็น `--color-fg` และทุกแผ่นมีขอบหมึก จึงไม่พึ่งสีอย่างเดียว

| แถว | สี | ข้อความหมึกบนสี |
|---|---|---|
| S | `#ff4d5e` | 5.5:1 |
| A | `#ff8a1f` | 7.6:1 |
| B | `#ffd21f` | 12.3:1 |
| C | `#2fd27a` | 9.0:1 |
| D | `#33b5f5` | 7.7:1 |
| แถวที่เพิ่มหรือเปลี่ยนชื่อจนไม่ตรง | ใช้สีตามลำดับแถว ถ้าเกิน 5 แถวใช้ `#b9c0d4` | 9.8:1 |

## Components

- `.btn` + `.btn-primary` / `.btn-secondary`: สูงอย่างน้อย 44 px
- ของในแถว: ปุ่มสูง 44 px, `aria-pressed` ตอนเลือก; ปุ่ม "ย้ายมาที่นี่" ขึ้นในทุกแถวที่ยังไม่มีชิ้นที่เลือก
- แถบภาพรวม: `role="img"` พร้อม `aria-label` บอกจำนวนทุกแถว
- `.skip-link`: ลิงก์แรกของทุกหน้า ไปที่ `#main-content`
