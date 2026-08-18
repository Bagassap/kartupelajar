import { StaticCanvas, FabricImage, Textbox, Rect, Gradient, FabricObject } from "fabric";
import QRCode from "qrcode";
import jsPDF from "jspdf";
import type { Student } from "@/types/student";
import { getPhotoUrl } from "@/lib/api";

/**
 * Fabric v6+ changed the default originX/originY from "left"/"top" (v5) to
 * "center"/"center". This restores v5-compatible top-left positioning as the
 * default so every `left`/`top` below means "top-left corner" unless a
 * specific object explicitly opts into center origin.
 */
FabricObject.ownDefaults.originX = "left";
FabricObject.ownDefaults.originY = "top";

/**
 * Card dimensions match the official template artwork pixel-for-pixel
 * (public/depan.jpg, public/belakang.jpg) so overlaid text/photo/QR line up
 * with the pre-designed logos, sidebar, and signature block baked into
 * those images.
 */
export const CARD_WIDTH = 1285;
export const CARD_HEIGHT = 2001;

const FRONT_TEMPLATE_URL = "/depan.jpg";
const BACK_TEMPLATE_URL = "/belakang.jpg";

const TEXT_DARK = "#312b2b";
const TEXT_LIGHT = "#ffffff";

let fontsLoadedPromise: Promise<void> | null = null;

/** Canvas text needs the font already registered in the document's font set
 * before drawing, since @font-face loading isn't awaited automatically the
 * way it is for regular DOM text. */
function ensureFontsLoaded(): Promise<void> {
  if (typeof document === "undefined") return Promise.resolve();
  if (!fontsLoadedPromise) {
    const specs = ["400 16px Satoshi", "500 16px Satoshi", "700 16px Satoshi", "900 16px Satoshi"];
    fontsLoadedPromise = Promise.all(specs.map((spec) => document.fonts.load(spec))).then(
      () => document.fonts.ready.then(() => undefined)
    );
  }
  return fontsLoadedPromise;
}

function formatTanggal(dateString: string) {
  return new Date(dateString).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

async function addBackgroundImage(canvas: StaticCanvas, url: string) {
  const img = await FabricImage.fromURL(url);
  img.set({
    left: 0,
    top: 0,
    scaleX: CARD_WIDTH / img.width!,
    scaleY: CARD_HEIGHT / img.height!,
  });
  canvas.add(img);
}

function getMeasureCtx(): CanvasRenderingContext2D | null {
  if (typeof document === "undefined") return null;
  return document.createElement("canvas").getContext("2d");
}

function measureTextWidth(text: string, fontSize: number, fontWeight: number) {
  const ctx = getMeasureCtx();
  if (!ctx) return text.length * fontSize * 0.55;
  ctx.font = `${fontWeight} ${fontSize}px Satoshi`;
  return ctx.measureText(text).width;
}

function fitFontSize(text: string, maxWidth: number, fontWeight: number, maxSize: number, minSize: number) {
  let size = maxSize;
  while (size > minSize && measureTextWidth(text, size, fontWeight) > maxWidth) {
    size -= 2;
  }
  return size;
}

export async function buildFrontCanvas(canvas: StaticCanvas, student: Student) {
  await ensureFontsLoaded();
  await addBackgroundImage(canvas, FRONT_TEMPLATE_URL);

  const photoUrl = getPhotoUrl(student.foto_path);
  if (photoUrl) {
    try {
      const img = await FabricImage.fromURL(photoUrl, { crossOrigin: "anonymous" });
      // Right-aligned and sized to reach a fixed bottom Y regardless of the
      // photo's own aspect ratio, so the photo's hard bottom crop edge always
      // lands inside the template's plain-white zone (not against the busy
      // courtyard background) where it reads as intentional, not cropped.
      const boxRight = 1270;
      const boxTop = 380;
      const targetBottom = 1620;
      const boxHeight = targetBottom - boxTop;
      const scale = boxHeight / img.height!;
      img.set({
        left: boxRight,
        top: boxTop,
        originX: "right",
        originY: "top",
        scaleX: scale,
        scaleY: scale,
      });
      canvas.add(img);
    } catch {
      // No photo available — the template's courtyard background shows through.
    }
  }

  const nameText = student.nama.toUpperCase();
  const nameFontSize = fitFontSize(nameText, 760, 900, 92, 46);
  const nameWidth = measureTextWidth(nameText, nameFontSize, 900);
  const nisFontSize = 44;
  const nisWidth = measureTextWidth(student.nis, nisFontSize, 500);

  const qrSize = 235;
  const gap = 36;
  const textBlockWidth = Math.max(nameWidth, nisWidth);
  const groupWidth = qrSize + gap + textBlockWidth;
  const groupLeft = (CARD_WIDTH - groupWidth) / 2;
  const qrLeft = groupLeft;
  const textLeft = groupLeft + qrSize + gap;
  const qrTop = 1500;

  // A full-width white panel masks the enlarged photo's lower portion so the
  // QR/name/NIS always sit on clean white, never on top of photo detail. It
  // fades in (rather than cutting hard) so the transition from photo to
  // white doesn't read as an obvious box, and stops just above the baked-in
  // TapCash footer so it doesn't paint over it. The fade finishes well
  // before the QR/name block starts, leaving a clear gap of plain white
  // between the photo and the text instead of them sitting flush together.
  const maskTop = 1280;
  const maskSolidAt = 1420;
  const maskBottom = 1893;
  canvas.add(
    new Rect({
      left: 0,
      top: maskTop,
      width: CARD_WIDTH,
      height: maskBottom - maskTop,
      fill: new Gradient({
        type: "linear",
        coords: { x1: 0, y1: 0, x2: 0, y2: maskBottom - maskTop },
        colorStops: [
          { offset: 0, color: "rgba(255,255,255,0)" },
          { offset: (maskSolidAt - maskTop) / (maskBottom - maskTop), color: "#ffffff" },
          { offset: 1, color: "#ffffff" },
        ],
      }),
    })
  );

  const qrDataUrl = await QRCode.toDataURL(student.nis, { margin: 1, width: 300 });
  const qrImg = await FabricImage.fromURL(qrDataUrl);
  qrImg.set({
    left: qrLeft,
    top: qrTop,
    scaleX: qrSize / qrImg.width!,
    scaleY: qrSize / qrImg.height!,
  });
  canvas.add(qrImg);

  // Name and NIS share the same left edge (not centered relative to each
  // other), but as a block they're vertically centered against the QR: the
  // block's mid-point matches the QR's mid-point, with a fixed gap between
  // the two lines.
  const nameToNisGap = 20;
  const nameBox = new Textbox(nameText, {
    left: textLeft,
    top: 0,
    width: textBlockWidth + 10,
    fontSize: nameFontSize,
    fontWeight: 900,
    fontFamily: "Satoshi",
    fill: TEXT_DARK,
    lineHeight: 1,
  });
  const nisBox = new Textbox(student.nis, {
    left: textLeft,
    top: 0,
    width: textBlockWidth + 10,
    fontSize: nisFontSize,
    fontWeight: 500,
    fontFamily: "Satoshi",
    fill: TEXT_DARK,
  });

  const blockHeight = nameBox.height + nameToNisGap + nisBox.height;
  const blockTop = qrTop + (qrSize - blockHeight) / 2;
  nameBox.set({ top: blockTop });
  nisBox.set({ top: blockTop + nameBox.height + nameToNisGap });
  canvas.add(nameBox, nisBox);

  canvas.renderAll();
}

export async function buildBackCanvas(canvas: StaticCanvas, student: Student) {
  await ensureFontsLoaded();
  await addBackgroundImage(canvas, BACK_TEMPLATE_URL);

  const labelX = 352;
  const valueX = 762;
  const rightMargin = 60;
  const valueWidth = CARD_WIDTH - valueX - rightMargin;
  const fontSize = 36;

  const rows: [string, string][] = [
    ["Nama", student.nama],
    ["NIS", student.nis],
    ["NISN", student.nisn],
    ["TTL", `${student.tempat_lahir}, ${formatTanggal(student.tanggal_lahir)}`],
    ["Jenis Kelamin", student.jenis_kelamin],
    ["Alamat Sekolah", student.alamat_sekolah],
    ["No. Telp. Sekolah", student.no_telp_sekolah],
  ];

  let y = 748;
  rows.forEach(([label, value]) => {
    const labelBox = new Textbox(label, {
      left: labelX,
      top: y,
      width: valueX - labelX - 10,
      fontSize,
      fontWeight: 700,
      fontFamily: "Satoshi",
      fill: TEXT_LIGHT,
    });
    const valueBox = new Textbox(`: ${value}`, {
      left: valueX,
      top: y,
      width: valueWidth,
      fontSize,
      fontWeight: 400,
      fontFamily: "Satoshi",
      fill: TEXT_LIGHT,
    });
    canvas.add(labelBox, valueBox);
    const rowHeight = Math.max(labelBox.height, valueBox.height);
    y += Math.max(rowHeight, fontSize * 1.16) + 16;
  });

  canvas.renderAll();
}

/**
 * Renders both sides of a student's card on off-screen canvases (never
 * attached to the DOM) and triggers a 2-page PDF download. Used for the
 * one-click "Download Kartu" action in the student table, where showing
 * the canvases isn't needed.
 */
export async function downloadCardPdf(student: Student) {
  const frontEl = document.createElement("canvas");
  const backEl = document.createElement("canvas");
  const front = new StaticCanvas(frontEl, { width: CARD_WIDTH, height: CARD_HEIGHT });
  const back = new StaticCanvas(backEl, { width: CARD_WIDTH, height: CARD_HEIGHT });

  try {
    await Promise.all([buildFrontCanvas(front, student), buildBackCanvas(back, student)]);

    const frontDataUrl = front.toDataURL({ format: "jpeg", quality: 0.92, multiplier: 2 });
    const backDataUrl = back.toDataURL({ format: "jpeg", quality: 0.92, multiplier: 2 });

    const widthMm = 54;
    const heightMm = widthMm * (CARD_HEIGHT / CARD_WIDTH);
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: [widthMm, heightMm] });
    pdf.addImage(frontDataUrl, "JPEG", 0, 0, widthMm, heightMm);
    pdf.addPage([widthMm, heightMm], "portrait");
    pdf.addImage(backDataUrl, "JPEG", 0, 0, widthMm, heightMm);
    pdf.save(`kartu-pelajar-${student.nis}.pdf`);
  } finally {
    front.dispose();
    back.dispose();
  }
}
