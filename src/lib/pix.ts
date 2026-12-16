import crypto from "crypto";

function tlv(id: string, value: string): string {
  const len = value.length.toString().padStart(2, "0");
  return `${id}${len}${value}`;
}

function formatAmount(amountCents: number): string {
  return (amountCents / 100).toFixed(2);
}

export function generatePixPayload(opts: {
  pixKey: string;
  merchantName: string;
  merchantCity: string;
  amountCents: number;
  txid?: string;
}): string {
  const txid = (opts.txid || "ORDER" + crypto.randomBytes(4).toString("hex").toUpperCase()).slice(0, 25);

  // GUI
  const gui = tlv("00", "br.gov.bcb.pix");
  // Key
  const key = tlv("01", opts.pixKey.replace(/\D/g, ""));
  const merchantAccountInfo = tlv("26", gui + key);

  const payloadFormat = tlv("00", "01");
  const initMethod = tlv("01", "12"); // dynamic
  const merchantCatCode = tlv("52", "0000");
  const currency = tlv("53", "986");
  const amount = tlv("54", formatAmount(opts.amountCents));
  const country = tlv("58", "BR");
  const name = tlv("59", (opts.merchantName || "CONTEUDO DIGITAL").substring(0, 25).toUpperCase());
  const city = tlv("60", (opts.merchantCity || "SAO PAULO").substring(0, 15).toUpperCase());
  const additionalData = tlv("62", tlv("05", txid));

  const withoutCrc =
    payloadFormat +
    initMethod +
    merchantAccountInfo +
    merchantCatCode +
    currency +
    amount +
    country +
    name +
    city +
    additionalData +
    "6304";

  const crc = crc16ccitt(withoutCrc).toUpperCase();
  return withoutCrc + crc;
}

function crc16ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if (crc & 0x8000) crc = (crc << 1) ^ 0x1021;
      else crc = crc << 1;
      crc &= 0xffff;
    }
  }
  return crc.toString(16).padStart(4, "0");
}
