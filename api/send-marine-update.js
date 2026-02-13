const API_URL = "https://api-weather-iota.vercel.app/api/marine/latest";
const WA_TOKEN = "wY5MeJRRvTzS2S2aaEce";
const WA_TARGET = "120363423269661129@g.us";

async function getLatestMarineData() {
  const res = await fetch(API_URL);
  const json = await res.json();

  if (!res.ok || !json.data) {
    console.log("Gagal ambil data dari API:", json);
    return null;
  }

  return json.data;
}

function formatTimestamp(ts) {
  if (!ts) return "-";

  try {
    let date;
    if (ts.seconds) date = new Date(ts.seconds * 1000);
    else if (ts._seconds) date = new Date(ts._seconds * 1000);
    else if (typeof ts === "number") date = new Date(ts);
    else date = new Date(ts);

    // Konversi ke WIB (UTC+7)
    const wibDate = new Date(date.getTime() + (7 * 60 * 60 * 1000));
    
    const day = wibDate.getUTCDate();
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    const month = monthNames[wibDate.getUTCMonth()];
    const year = wibDate.getUTCFullYear();
    
    const hours = String(wibDate.getUTCHours()).padStart(2, '0');
    const minutes = String(wibDate.getUTCMinutes()).padStart(2, '0');
    const seconds = String(wibDate.getUTCSeconds()).padStart(2, '0');
    
    return `${day} ${month} ${year} | ${hours}:${minutes}.${seconds} WIB`;
  } catch {
    return "-";
  }
}

function formatMessage(data) {

  // ===== LEVEL OMBak =====
  function getWaveLevel(height) {
    if (height <= 1.25) return "Tenang 🟢";
    if (height <= 2.5) return "Sedang 🟡";
    if (height <= 4) return "Kuat 🟡";
    if (height <= 6) return "Besar 🟠";
    return "Bahaya 🔴";
  }

  // ===== LEVEL ANGIN =====
  function getWindLevel(speed) {
    if (speed < 5) return "Tenang 🟢";
    if (speed < 10) return "Sedang 🟡";
    if (speed < 17) return "Kencang 🟠";
    if (speed < 25) return "Sangat Kencang 🟠";
    return "Bahaya 🔴";
  }

  // ===== INTENSITAS OMBak =====
  function getWaveIntensityCategory(intensity) {
    const categories = {
      1: "Tenang 🟢",
      2: "Biasa 🟡",
      3: "Kuat 🟡",
      4: "Besar 🟠",
      5: "Bahaya 🔴",
    };
    return categories[intensity] || "-";
  }

  // ===== RINGKASAN PENJELASAN =====
  function getSummaryExplanation(waveHeight, windSpeed, waveIntensity) {
    // Cek kondisi berbahaya
    if (waveHeight > 6 || windSpeed >= 25) {
      return "Kondisi laut lagi ekstrem nih. Ombak dan anginnya sangat tidak bersahabat. Sebaiknya hindari aktivitas di laut dulu ya.";
    }
    
    if (waveHeight > 4 || windSpeed >= 17) {
      return "Lautnya lagi cukup ganas. Ombak lumayan tinggi dan anginnya kenceng banget. Kalau mau ke laut, harus ekstra hati-hati.";
    }
    
    if (waveHeight > 2.5 || windSpeed >= 10 || waveIntensity >= 3) {
      return "Kondisi laut sedang cukup bergerak. Ombak dan anginnya lumayan terasa. Kalau mau beraktivitas di laut, pastikan persiapan oke ya.";
    }
    
    if (waveHeight > 1.25 || windSpeed >= 5 || waveIntensity >= 2) {
      return "Lautnya masih terbilang tenang tapi mulai ada gerakan. Ombak dan angin masih dalam batas aman. Cocok buat aktivitas ringan di laut.";
    }
    
    return "Kondisi laut lagi sangat tenang. Ombak kecil dan angin sepoi-sepoi. Waktunya yang pas buat aktivitas di laut.";
  }

  const waveLevel = getWaveLevel(data.wave_height || 0);
  const windLevel = getWindLevel(data.wind_speed || 0);
  const waveIntensity = getWaveIntensityCategory(data.wave_intensity);
  const summary = getSummaryExplanation(data.wave_height || 0, data.wind_speed || 0, data.wave_intensity || 1);

  return (
    `🌊 *KABAR KONDISI LAUT* 🌊\n\n` +

    `📌 *Tingkat Waspada*\n` +
    `• Tingkat Waspada Ombak: *${waveLevel}*\n` +
    `• Tingkat Waspada Angin: *${windLevel}*\n\n` +

    `🌊 *DETAIL Ombak*\n` +
    `• Tinggi Ombak sekitar ${data.wave_height} meter\n` +
    `• Ombak Datang tiap ${data.wave_period ?? "-"} detik\n` +
    `• Tingkat Kekuatan Ombak: ${waveIntensity}\n\n` +

    `💨 *DETAIL ANGIN*\n` +
    `• Angin Datang dari arah ${data.wind_direction}\n` +
    `• Kecepatan Angin sekitar ${data.wind_speed} m/detik\n\n` +

    `📝 *Ringkasan*\n${summary}\n\n` +

    `🕒 Diperbarui: ${formatTimestamp(data.timestamp)}`
  );
}

async function sendWhatsApp(message) {
  const res = await fetch("https://api.fonnte.com/send", {
    method: "POST",
    headers: { Authorization: WA_TOKEN },
    body: new URLSearchParams({
      target: WA_TARGET,
      message,
    }),
  });

  return await res.json();
}

export default async function handler(req, res) {
  try {
    console.log("🚀 Mengambil data laut...");
    const data = await getLatestMarineData();
    
    if (!data) {
      return res.status(500).json({ 
        success: false, 
        message: "Gagal mengambil data laut" 
      });
    }

    const message = formatMessage(data);
    console.log("\nPesan:\n", message);

    console.log("\nMengirim ke WhatsApp...");
    const result = await sendWhatsApp(message);
    console.log("Response:", result);

    return res.status(200).json({ 
      success: true, 
      message: "WhatsApp terkirim",
      waResponse: result,
      data: data
    });
  } catch (error) {
    console.error("Error:", error);
    return res.status(500).json({ 
      success: false, 
      message: "Terjadi error",
      error: error.message 
    });
  }
}
