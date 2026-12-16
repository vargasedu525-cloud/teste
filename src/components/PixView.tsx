"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";

export default function PixView({ payload }: { payload: string }) {
  const [qr, setQr] = useState<string>("");

  useEffect(() => {
    QRCode.toDataURL(payload, { width: 260, margin: 1 }).then(setQr).catch(() => setQr(""));
  }, [payload]);

  return (
    <div className="flex flex-col items-center gap-4">
      {qr ? <img src={qr} alt="QR Code PIX" className="rounded bg-white p-2" /> : <p className="text-neutral-400">Gerando QR...</p>}
      <div className="w-full">
        <p className="mb-2 text-sm text-neutral-300">PIX Copia e Cola:</p>
        <textarea readOnly value={payload} className="h-28 w-full rounded border border-neutral-700 bg-neutral-950 p-2 text-xs" />
      </div>
      <button
        className="rounded bg-neutral-800 px-4 py-2 text-sm hover:bg-neutral-700"
        onClick={async () => {
          await navigator.clipboard.writeText(payload);
          alert("Código PIX copiado!");
        }}
      >
        Copiar código PIX
      </button>
    </div>
  );
}
