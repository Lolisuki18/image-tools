"use client";

import { useEffect, useRef, useState } from "react";
import ReactCrop, {
  centerCrop,
  makeAspectCrop,
  type PercentCrop,
} from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import {
  Download,
  Loader2,
  Printer,
  RotateCcw,
  ScanFace,
  TriangleAlert,
} from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useLocale } from "@/hooks/useLocale";
import { useCarriedState } from "@/lib/carriedState";
import {
  createPhotoSheet,
  cropAroundHead,
  HEAD_GUIDE,
  ID_PHOTO_SIZES,
  layoutSheet,
  PAPER_SIZES,
  renderIdPhoto,
  type HeadArea,
} from "@/lib/idPhoto";
import { findHeads } from "@/lib/findHead";
import { keepPerson } from "@/lib/keepPerson";
import {
  backgroundRemovalError,
  removeImageBackground,
} from "@/lib/removeImageBackground";
import { saveBlob } from "@/lib/saveBlob";

type Size = { width: number; height: number };

const COLORS = [
  { value: "#ffffff", vi: "Nền trắng", en: "White background" },
  { value: "#1f7ae0", vi: "Nền xanh", en: "Blue background" },
];

const T = {
  vi: {
    another: "Chọn ảnh khác",
    loadingModel: "Đang tải AI lần đầu, chỉ cần một lần…",
    removing: "Đang tách nền. Bạn có thể chỉnh khung ngay trong lúc chờ.",
    retry: "Tách nền lại",
    touching:
      "Có người đứng dính vào người này nên không xóa riêng được. Hãy thu nhỏ khung hoặc dùng ảnh chụp một mình.",
    choose: "Chọn người cần làm ảnh thẻ:",
    person: (index: number) => `Người thứ ${index} từ trái sang`,
    align: "Căn theo khuôn mặt",
    aligned: "Đã tự căn theo khuôn mặt. Bạn vẫn có thể kéo khung để chỉnh.",
    noFace: "Không tự tìm thấy khuôn mặt, bạn hãy tự kéo khung.",
    hint: "Kéo khung sao cho đỉnh đầu và cằm vừa trong hình bầu dục.",
    alt: "Ảnh chân dung cần cắt",
    size: "Khổ ảnh",
    background: "Màu nền",
    custom: "Màu tùy chọn",
    original: "Giữ nền gốc",
    paper: "Giấy in",
    photo: "Tải ảnh thẻ (JPG)",
    sheet: (count: number) => `Tải tờ in ${count} ảnh (PDF)`,
    printTip: "Khi in, chọn tỉ lệ 100% (Actual size) để ảnh ra đúng khổ.",
    failed: "Không tạo được ảnh thẻ.",
  },
  en: {
    another: "Choose another image",
    loadingModel: "Loading the AI for the first time, only needed once…",
    removing: "Removing the background. You can adjust the frame while waiting.",
    retry: "Remove background again",
    touching:
      "Someone is touching this person, so they couldn't be removed separately. Tighten the frame or use a photo of one person.",
    choose: "Choose who the ID photo is for:",
    person: (index: number) => `Person ${index} from the left`,
    align: "Align to face",
    aligned: "Aligned to the face. You can still drag the frame to adjust it.",
    noFace: "Couldn't find a face automatically, so please move the frame yourself.",
    hint: "Move the frame so the top of the head and the chin fit inside the oval.",
    alt: "Portrait to crop",
    size: "Photo size",
    background: "Background",
    custom: "Custom color",
    original: "Keep original",
    paper: "Print paper",
    photo: "Download ID photo (JPG)",
    sheet: (count: number) => `Download print sheet, ${count} photos (PDF)`,
    printTip: "Print at 100% (Actual size) to get the exact dimensions.",
    failed: "Couldn't create the ID photo.",
  },
} as const;

const THUMB_SIZE = 56;

/** Cắt đúng khuôn mặt từ ảnh gốc bằng CSS, khỏi phải tạo thêm ảnh. */
function faceThumbStyle(url: string, head: HeadArea, image: Size) {
  const area = (head.bottom - head.top) * image.height * 1.15;
  const scale = THUMB_SIZE / area;
  const left = head.centerX * image.width - area / 2;
  const top = ((head.top + head.bottom) / 2) * image.height - area / 2;
  return {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    backgroundImage: `url(${url})`,
    backgroundSize: `${image.width * scale}px ${image.height * scale}px`,
    backgroundPosition: `${-left * scale}px ${-top * scale}px`,
  };
}

const chipClass = (active: boolean) =>
  `rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
    active
      ? "bg-primary text-white"
      : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
  }`;
const LEGEND_CLASS = "mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200";

type Faces = { source: Source; image: Size; heads: HeadArea[]; main: number };
type Source = { file: File; url: string };
type Cutout = { source: Source; blob: Blob; url: string };
/** Ảnh tách nền chỉ còn một người, dùng khi ảnh có nhiều khuôn mặt. */
type Solo = {
  cutout: Cutout;
  faceIndex: number;
  touching: boolean;
  blob: Blob;
  url: string;
};

export default function IdPhotoMakerTool() {
  const locale = useLocale();
  const t = T[locale];
  const [source, setSource] = useState<Source | null>(null);
  const [cutout, setCutout] = useState<Cutout | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [removalError, setRemovalError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [natural, setNatural] = useState<{ width: number; height: number } | null>(null);
  const [crop, setCrop] = useCarriedState<PercentCrop | null>("id-photo.crop", null);
  const [faces, setFaces] = useState<Faces | null>(null);
  const [chosenFace, setChosenFace] = useCarriedState<number | null>(
    "id-photo.face",
    null
  );
  // Người dùng đã tự chỉnh khung (kể cả trước khi đổi ngôn ngữ) thì không tự căn đè lên.
  const cropTouched = useRef(crop !== null);
  const [sizeId, setSizeId] = useCarriedState<string>("id-photo.size", "3x4");
  const [paperId, setPaperId] = useCarriedState<string>("id-photo.paper", "10x15");
  const [color, setColor] = useCarriedState<string>("id-photo.color", "#ffffff");
  const [keepBackground, setKeepBackground] = useCarriedState("id-photo.keep", false);

  const size = ID_PHOTO_SIZES.find((item) => item.id === sizeId)!;
  const paper = PAPER_SIZES.find((item) => item.id === paperId)!;
  const aspect = size.width / size.height;
  // undefined: đang tìm; null: không thấy khuôn mặt nào.
  const found = faces?.source === source ? faces : null;
  const faceIndex = chosenFace ?? found?.main ?? -1;
  const head = found ? (found.heads[faceIndex] ?? null) : undefined;
  const separated = cutout?.source === source ? cutout : null;
  const [solo, setSolo] = useState<Solo | null>(null);
  const soloReady =
    solo?.cutout === separated && solo?.faceIndex === faceIndex ? solo : null;
  const heads = found?.heads;
  const crowded = heads !== undefined && heads.length > 1;
  const ready = crowded ? soloReady : separated;

  useEffect(() => {
    if (!source) return;
    let cancelled = false;
    removeImageBackground(source.file, (percent) => {
      if (!cancelled) setProgress(percent);
    }).then(
      (blob) => {
        if (!cancelled) setCutout({ source, blob, url: URL.createObjectURL(blob) });
      },
      (err) => {
        if (!cancelled) setRemovalError(backgroundRemovalError(err, locale));
      }
    );
    return () => {
      cancelled = true;
    };
  }, [source, attempt, locale]);

  useEffect(() => {
    if (!separated || !heads || !crowded) return;
    let cancelled = false;
    keepPerson(separated.blob, heads, faceIndex)
      // Không tách riêng được (vd thiếu bộ nhớ) thì vẫn dùng ảnh còn đủ mọi người.
      .catch(() => ({ blob: separated.blob, touching: true }))
      .then(({ blob, touching }) => {
        if (cancelled) return;
        const url = URL.createObjectURL(blob);
        setSolo({ cutout: separated, faceIndex, touching, blob, url });
      });
    return () => {
      cancelled = true;
    };
  }, [separated, heads, crowded, faceIndex]);
  useEffect(() => () => void (solo && URL.revokeObjectURL(solo.url)), [solo]);

  const aspectRef = useRef(aspect);
  useEffect(() => {
    aspectRef.current = aspect;
  }, [aspect]);
  useEffect(() => {
    if (!source) return;
    let cancelled = false;
    findHeads(source.file).then(
      ({ image, heads, main }) => {
        if (cancelled) return;
        setFaces({ source, image, heads, main });
        if (heads[main] && !cropTouched.current)
          setCrop(cropAroundHead(heads[main], image, aspectRef.current));
      },
      // Không tải được model thì vẫn tự kéo khung như thường.
      () => {
        if (!cancelled)
          setFaces({ source, image: { width: 0, height: 0 }, heads: [], main: -1 });
      }
    );
    return () => {
      cancelled = true;
    };
  }, [source, setCrop]);

  useEffect(() => () => void (source && URL.revokeObjectURL(source.url)), [source]);
  useEffect(() => () => void (cutout && URL.revokeObjectURL(cutout.url)), [cutout]);

  const seedCrop = (image: { width: number; height: number }, ratio: number) =>
    setCrop(
      head
        ? cropAroundHead(head, image, ratio)
        : centerCrop(
            makeAspectCrop({ unit: "%", height: 90 }, ratio, image.width, image.height),
            image.width,
            image.height
          )
    );

  const openFile = ([file]: File[]) => {
    if (!file) return;
    setRemovalError(null);
    setError(null);
    setProgress(null);
    setSource({ file, url: URL.createObjectURL(file) });
  };

  if (!source) return <UploadZone onFilesSelected={openFile} />;

  const image = keepBackground ? source.file : ready?.blob;
  const canExport = Boolean(image && crop && crop.width > 0 && !busy);

  const download = async (asSheet: boolean) => {
    if (!image || !crop) return;
    setBusy(true);
    setError(null);
    try {
      const area = {
        x: crop.x / 100,
        y: crop.y / 100,
        width: crop.width / 100,
        height: crop.height / 100,
      };
      const photo = await renderIdPhoto(image, area, size, keepBackground ? null : color);
      const base = `${source.file.name.replace(/\.[^/.]+$/, "")}-${size.id}`;
      if (asSheet) {
        const sheet = await createPhotoSheet(await photo.arrayBuffer(), size, paper);
        await saveBlob(sheet, `${base}-${paper.id}.pdf`);
      } else {
        await saveBlob(photo, `${base}.jpg`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t.failed);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="min-w-0 truncate text-sm font-medium text-slate-600 dark:text-slate-300">
          {source.file.name}
        </p>
        <Button
          variant="ghost"
          size="sm"
          disabled={busy}
          onClick={() => {
            setSource(null);
            setCrop(null);
            setChosenFace(null);
            cropTouched.current = false;
          }}
        >
          <RotateCcw size={14} />
          {t.another}
        </Button>
      </div>

      {!ready && !removalError && (
        <div role="status" className="rounded-xl bg-primary-light px-4 py-3 text-sm">
          <p className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
            <Loader2 size={15} className="shrink-0 animate-spin text-primary" />
            {progress === null ? t.removing : t.loadingModel}
          </p>
          {progress !== null && <ProgressBar value={progress} className="mt-2" />}
        </div>
      )}
      {(removalError || error) && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
        >
          <TriangleAlert size={15} className="shrink-0" />
          <span className="min-w-0 flex-1">{error ?? removalError}</span>
          {removalError && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setRemovalError(null);
                setAttempt(attempt + 1);
              }}
            >
              {t.retry}
            </Button>
          )}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-[1fr_260px]">
        <div className="text-center">
          <ReactCrop
            crop={crop ?? undefined}
            aspect={aspect}
            keepSelection
            minWidth={40}
            onChange={(_, percent) => setCrop(percent)}
            onDragStart={() => (cropTouched.current = true)}
            renderSelectionAddon={() => (
              <div
                className="pointer-events-none absolute left-1/2 w-[58%] -translate-x-1/2 rounded-[50%] border-2 border-dashed border-primary/70"
                style={{
                  top: `${HEAD_GUIDE.top * 100}%`,
                  height: `${HEAD_GUIDE.height * 100}%`,
                }}
              />
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- blob URL preview */}
            <img
              src={keepBackground || !ready ? source.url : ready.url}
              alt={t.alt}
              className="max-h-[65vh] w-auto max-w-full"
              style={{ backgroundColor: color }}
              onLoad={(e) => {
                const { naturalWidth: width, naturalHeight: height } = e.currentTarget;
                setNatural({ width, height });
                // Ảnh tách nền cùng cỡ ảnh gốc nên khung đang chỉnh vẫn đúng.
                if (!crop) seedCrop({ width, height }, aspect);
              }}
            />
          </ReactCrop>
          <p role="status" className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {head ? t.aligned : head === null ? t.noFace : null} {!head && t.hint}
          </p>
          {found && found.heads.length > 1 && (
            <div role="group" aria-label={t.choose} className="mt-3">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {t.choose}
              </p>
              <div className="mt-2 flex flex-wrap justify-center gap-2">
                {found.heads.map((item, index) => (
                  <button
                    key={index}
                    type="button"
                    aria-label={t.person(index + 1)}
                    title={t.person(index + 1)}
                    aria-pressed={index === faceIndex}
                    onClick={() => {
                      setChosenFace(index);
                      setCrop(cropAroundHead(item, found.image, aspect));
                    }}
                    style={faceThumbStyle(source.url, item, found.image)}
                    className={`rounded-full ring-offset-2 dark:ring-offset-slate-950 ${
                      index === faceIndex
                        ? "ring-2 ring-primary"
                        : "opacity-70 ring-1 ring-slate-300 hover:opacity-100 dark:ring-slate-600"
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
          {soloReady?.touching && !keepBackground && (
            <p role="status" className="mt-2 text-xs text-amber-700 dark:text-amber-300">
              {t.touching}
            </p>
          )}
          {head && natural && (
            <Button
              variant="ghost"
              size="sm"
              className="mt-1"
              onClick={() => seedCrop(natural, aspect)}
            >
              <ScanFace size={14} />
              {t.align}
            </Button>
          )}
        </div>

        <div className="space-y-5">
          <div role="group" aria-label={t.size}>
            <p className={LEGEND_CLASS}>{t.size}</p>
            <div className="flex flex-wrap gap-2">
              {ID_PHOTO_SIZES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={item.id === sizeId}
                  onClick={() => {
                    setSizeId(item.id);
                    if (natural) seedCrop(natural, item.width / item.height);
                  }}
                  className={chipClass(item.id === sizeId)}
                >
                  {item[locale]}
                </button>
              ))}
            </div>
          </div>

          <div role="group" aria-label={t.background}>
            <p className={LEGEND_CLASS}>{t.background}</p>
            <div className="flex flex-wrap items-center gap-2">
              {COLORS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={!keepBackground && color === item.value}
                  onClick={() => {
                    setColor(item.value);
                    setKeepBackground(false);
                  }}
                  className={`flex items-center gap-1.5 ${chipClass(!keepBackground && color === item.value)}`}
                >
                  <span
                    aria-hidden
                    className="h-3 w-3 rounded-full border border-slate-300"
                    style={{ backgroundColor: item.value }}
                  />
                  {item[locale]}
                </button>
              ))}
              <input
                type="color"
                aria-label={t.custom}
                title={t.custom}
                value={color}
                onChange={(e) => {
                  setColor(e.target.value);
                  setKeepBackground(false);
                }}
                className="h-7 w-9 cursor-pointer rounded border border-slate-200 p-0.5 dark:border-slate-700"
              />
              <button
                type="button"
                aria-pressed={keepBackground}
                onClick={() => setKeepBackground(true)}
                className={chipClass(keepBackground)}
              >
                {t.original}
              </button>
            </div>
          </div>

          <div role="group" aria-label={t.paper}>
            <p className={LEGEND_CLASS}>{t.paper}</p>
            <div className="flex flex-wrap gap-2">
              {PAPER_SIZES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={item.id === paperId}
                  onClick={() => setPaperId(item.id)}
                  className={chipClass(item.id === paperId)}
                >
                  {item[locale]}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Button
              className="w-full"
              disabled={!canExport}
              onClick={() => download(false)}
            >
              <Download size={15} />
              {t.photo}
            </Button>
            <Button
              variant="secondary"
              className="w-full"
              disabled={!canExport}
              onClick={() => download(true)}
            >
              <Printer size={15} />
              {t.sheet(layoutSheet(size, paper).positions.length)}
            </Button>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.printTip}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
