import ToolCard from "@/components/tools/ToolCard";
import { tools } from "@/lib/tools";
import { Shield, Zap, Gift } from "lucide-react";

const highlights = [
  { icon: Shield, label: "Bảo mật tuyệt đối", desc: "Ảnh không rời thiết bị" },
  { icon: Zap,    label: "Xử lý tức thì",    desc: "Không cần chờ upload" },
  { icon: Gift,   label: "Hoàn toàn miễn phí", desc: "Không giới hạn số lượng" },
];

export default function Home() {
  return (
    <div>
      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-light via-white to-violet-50 px-4 py-16 text-center sm:px-6 sm:py-24">
        {/* Decorative blobs */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-violet-400/10 blur-3xl"
        />

        {/* Badge */}
        <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-white px-4 py-1.5 text-xs font-semibold text-primary shadow-sm">
          ✨ Miễn phí · Bảo mật · Không cần upload
        </span>

        <h1 className="mx-auto max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl">
          Công cụ xử lý{" "}
          <span className="text-gradient bg-gradient-to-r from-primary to-violet-500">
            ảnh &amp; file
          </span>{" "}
          trực tuyến, miễn phí
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base text-slate-600 sm:text-lg">
          Xử lý ảnh ngay trên trình duyệt của bạn — nhanh, riêng tư, không cần
          cài đặt hay upload lên bất kỳ máy chủ nào.
        </p>

        {/* Feature highlights */}
        <div className="mx-auto mt-10 flex max-w-2xl flex-col gap-4 sm:flex-row sm:justify-center">
          {highlights.map(({ icon: Icon, label, desc }) => (
            <div
              key={label}
              className="flex flex-1 items-center gap-3 rounded-xl border border-slate-200 bg-white/80 px-4 py-3 text-left shadow-sm backdrop-blur-sm"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                <Icon size={18} />
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-800">{label}</p>
                <p className="text-xs text-slate-500">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Tool grid ── */}
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <h2 className="mb-6 text-center text-sm font-semibold uppercase tracking-widest text-slate-400">
          Công cụ hiện có
        </h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      </section>
    </div>
  );
}
