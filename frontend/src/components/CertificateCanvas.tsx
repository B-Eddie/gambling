import { useEffect, useRef, useState } from "react";
import { ui } from "../copy.ts";
import type { CheckOutcome } from "../lib/api.ts";
import { groupDigits } from "../lib/format.ts";

interface Props {
  number: string;
  gamblerId: string;
  attemptId: string;
  createdAt: number;
  checks: CheckOutcome[];
  tier: string;
  freeSpin: boolean;
}

export function CertificateCanvas({ number, gamblerId, attemptId, createdAt, checks, tier, freeSpin }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [png, setPng] = useState<string | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    drawCertificate(ctx, canvas.width, canvas.height, {
      number,
      gamblerId,
      attemptId,
      createdAt,
      checks,
      tier,
      freeSpin,
    });
    setPng(canvas.toDataURL("image/png"));
  }, [number, gamblerId, attemptId, createdAt, tier, freeSpin]);

  return (
    <div className="flex flex-col items-center gap-4">
      <canvas ref={ref} width={900} height={640} className="w-full h-auto border border-line rounded-sm" />
      <a
        href={png ?? "#"}
        download={`theorem-casino-${attemptId.slice(0, 8)}.png`}
        className={`border border-gold text-gold hover:bg-gold/10 px-4 py-2 rounded-sm tracking-widest text-sm font-bold ${png ? "" : "pointer-events-none opacity-40"}`}
      >
        {ui.cert.download}
      </a>
    </div>
  );
}

function drawCertificate(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: { number: string; gamblerId: string; attemptId: string; createdAt: number; checks: CheckOutcome[]; tier: string; freeSpin: boolean },
): void {
  ctx.fillStyle = "#0b0b10";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#ffd700";
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 14, w - 28, h - 28);
  ctx.lineWidth = 1;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd700";
  ctx.font = "bold 34px Menlo, monospace";
  ctx.fillText(ui.cert.title, w / 2, 78);

  ctx.fillStyle = "#e8e8f0";
  ctx.font = "16px Menlo, monospace";
  wrapText(ctx, ui.cert.body, w / 2, 110, 600, 26);

  ctx.fillStyle = "#6a6a80";
  ctx.font = "14px Menlo, monospace";
  ctx.fillText(`ATTEMPT ${p.attemptId.slice(0, 8).toUpperCase()} · TIER: ${p.tier} · ${new Date(p.createdAt).toUTCString()}`, w / 2, 170);

  ctx.fillStyle = "#e8e8f0";
  ctx.font = "bold 18px Menlo, monospace";
  ctx.fillText("THE NUMBER:", w / 2, 210);
  ctx.font = "14px Menlo, monospace";
  const numLines = wrapText(ctx, groupDigits(p.number), w / 2, 240, 760, 22);
  const numBottom = 240 + (numLines - 1) * 22;

  ctx.fillStyle = "#e8e8f0";
  ctx.font = "bold 18px Menlo, monospace";
  ctx.fillText("THE GREATEST CHECKS IN MATHEMATICS:", w / 2, numBottom + 40);
  ctx.font = "14px Menlo, monospace";
  let y = numBottom + 72;
  const checks = p.checks.slice(0, 7);
  for (const c of checks) {
    const color = c.status === "checked" ? "#00ff9d" : c.status === "ceremonial" ? "#ffd700" : "#6a6a80";
    ctx.fillStyle = color;
    ctx.textAlign = "left";
    ctx.fillText(`▸ ${c.name}`, 90, y);
    ctx.fillStyle = "#e8e8f0";
    const status = c.status.toUpperCase();
    ctx.textAlign = "right";
    ctx.fillText(status, w - 90, y);
    y += 24;
  }
  ctx.textAlign = "center";

  ctx.fillStyle = "#00ff9d";
  ctx.font = "bold 20px Menlo, monospace";
  ctx.fillText(ui.cert.line, w / 2, Math.min(y + 42, h - 110));

  ctx.fillStyle = "#e8e8f0";
  ctx.font = "14px Menlo, monospace";
  ctx.fillText(ui.cert.issue(p.gamblerId), w / 2, Math.min(y + 70, h - 82));
  ctx.fillText(`FREE SPIN: ${p.freeSpin ? "YES. NO STRINGS. ODD, RIGHT?" : "NO. PAID IN FULL."}`, w / 2, Math.min(y + 90, h - 62));

  ctx.fillStyle = "#ffd700";
  ctx.font = "bold 16px Menlo, monospace";
  ctx.fillText(ui.cert.signed, w - 130, h - 70);
  ctx.strokeStyle = "#ffd700";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(w - 260, h - 74);
  ctx.lineTo(w - 52, h - 74);
  ctx.stroke();
  ctx.fillStyle = "#ffd700";
  ctx.font = "18px Menlo, monospace";
  ctx.fillText("★", 84, h - 70);
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number): number {
  const words = text.split("");
  let line = "";
  let lines = 1;
  for (const ch of words) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = ch;
      y += lineHeight;
      lines++;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, y);
  return lines;
}