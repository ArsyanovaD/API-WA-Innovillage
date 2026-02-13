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
    if (height <= 4) return "Kuat 🟠";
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
      3: "Kuat 🟠",
      4: "Besar 🟠",
      5: "Bahaya 🔴",
    };
    return categories[intensity] || "-";
  }

  // ===== RINGKASAN PENJELASAN =====
  function getSummaryExplanation(waveHeight, windSpeed, waveIntensity) {
    const waveDangerous = waveHeight > 6;
    const windDangerous = windSpeed >= 25;
    const waveHigh = waveHeight > 4;
    const windHigh = windSpeed >= 17;
    const waveMedium = waveHeight > 2.5;
    const windMedium = windSpeed >= 10;
    const waveIntensityHigh = waveIntensity >= 3;
    const waveLow = waveHeight > 1.25;
    const windLow = windSpeed >= 5;
    const waveIntensityLow = waveIntensity >= 2;

    // Kondisi ekstrem - keduanya berbahaya
    if (waveDangerous && windDangerous) {
      return "Kondisi laut lagi ekstrem banget! Ombak dan anginnya sama-sama sangat tidak bersahabat. Sebaiknya hindari aktivitas di laut dulu ya.";
    }
    
    // Hanya ombak yang ekstrem
    if (waveDangerous) {
      return "Ombaknya lagi bahaya nih, tingginya di atas 6 meter! Anginnya masih " + (windHigh ? "cukup kencang" : windMedium ? "lumayan" : "aman") + ". Jangan ke laut dulu ya.";
    }
    
    // Hanya angin yang ekstrem  
    if (windDangerous) {
      return "Anginnya lagi sangat kencang banget, berbahaya! Ombaknya sih masih " + (waveHigh ? "cukup tinggi" : waveMedium ? "lumayan" : "aman") + ". Tetap hindari aktivitas di laut ya.";
    }
    
    // Keduanya tinggi
    if (waveHigh && windHigh) {
      return "Lautnya lagi cukup ganas. Ombak lumayan tinggi dan anginnya kenceng banget. Kalau mau ke laut, harus ekstra hati-hati.";
    }
    
    // Hanya ombak tinggi
    if (waveHigh) {
      return "Ombaknya lagi cukup tinggi nih, di atas 4 meter. Anginnya sih " + (windMedium ? "lumayan" : "masih aman") + ". Kalau ke laut, waspada sama ombaknya ya.";
    }
    
    // Hanya angin tinggi
    if (windHigh) {
      return "Anginnya lagi kenceng banget nih. Ombaknya masih " + (waveMedium ? "lumayan bergerak" : "terbilang aman") + ". Kalau ke laut, hati-hati sama anginnya ya.";
    }
    
    // Keduanya sedang
    if ((waveMedium || waveIntensityHigh) && windMedium) {
      return "Kondisi laut sedang cukup bergerak. Ombak dan anginnya lumayan terasa keduanya. Kalau mau beraktivitas di laut, pastikan persiapan oke ya.";
    }
    
    // Hanya ombak sedang
    if (waveMedium || waveIntensityHigh) {
      return "Ombaknya lumayan bergerak nih. Anginnya sih " + (windLow ? "masih ringan" : "tenang") + ". Kalau ke laut, perhatikan ombaknya ya.";
    }
    
    // Hanya angin sedang
    if (windMedium) {
      return "Anginnya lumayan terasa nih. Ombaknya masih " + (waveLow ? "ada gerakan ringan" : "tenang") + ". Kalau ke laut, waspada sama anginnya.";
    }
    
    // Keduanya ringan
    if ((waveLow || waveIntensityLow) && windLow) {
      return "Lautnya masih terbilang tenang tapi mulai ada gerakan ringan di ombak dan angin. Masih dalam batas aman. Cocok buat aktivitas ringan di laut.";
    }
    
    // Hanya ombak ringan
    if (waveLow || waveIntensityLow) {
      return "Ombaknya mulai ada gerakan ringan. Anginnya tenang. Masih aman buat aktivitas di laut.";
    }
    
    // Hanya angin ringan
    if (windLow) {
      return "Anginnya mulai bergerak ringan. Ombaknya masih sangat tenang. Masih aman buat aktivitas di laut.";
    }
    
    return "Kondisi laut lagi sangat tenang. Ombak kecil dan angin sepoi-sepoi. Waktunya yang pas buat aktivitas di laut.";
  }

  // Format angka ke 2 desimal
  const formatNumber = (num) => {
    if (num == null || isNaN(num)) return "-";
    return Number(num).toFixed(2);
  };

  // Hitung kecepatan gelombang: v ≈ 1.56T (m/s), konversi ke knot: × 1.94
  const calculateWaveSpeedKnot = (period) => {
    if (period == null) return null;
    const speedMS = 1.56 * period; // m/s (rumus deep water: v ≈ 1.56T)
    const speedKnot = speedMS * 1.94; // konversi m/s ke knot
    return speedKnot;
  };

  // Konversi m/s ke knot
  const convertMStoKnot = (speedMS) => {
    if (speedMS == null) return null;
    return speedMS * 1.94;
  };

  const waveLevel = getWaveLevel(data.wave_height || 0);
  const windLevel = getWindLevel(data.wind_speed || 0);
  const waveIntensity = getWaveIntensityCategory(data.wave_intensity);
  const summary = getSummaryExplanation(data.wave_height || 0, data.wind_speed || 0, data.wave_intensity || 1);
  const waveSpeedKnot = calculateWaveSpeedKnot(data.wave_period);
  const windSpeedKnot = convertMStoKnot(data.wind_speed);

  return (
    `🌊 *KABAR KONDISI LAUT* 🌊\n\n` +

    `📌 *Tingkat Waspada*\n` +
    `• Tingkat Waspada Ombak: *${waveLevel}*\n` +
    `• Tingkat Waspada Angin: *${windLevel}*\n\n` +

    `🌊 *DETAIL Ombak*\n` +
    `• Tinggi Ombak sekitar ${formatNumber(data.wave_height)} meter\n` +
    `• Ombak Datang tiap ${formatNumber(data.wave_period)} detik\n` +
    (data.wave_frequency != null ? `• Frekuensi Ombak: ${formatNumber(data.wave_frequency)} Hz\n` : "") +
    (waveSpeedKnot != null ? `• Kecepatan Ombak: ${formatNumber(waveSpeedKnot)} knot\n` : "") +
    `• Tingkat Kekuatan Ombak: ${waveIntensity}\n\n` +

    `💨 *DETAIL ANGIN*\n` +
    `• Angin Datang dari arah ${data.wind_direction}\n` +
    `• Kecepatan Angin sekitar ${formatNumber(data.wind_speed)} m/detik\n` +
    (windSpeedKnot != null ? `• Kecepatan Angin sekitar ${formatNumber(windSpeedKnot)} knot\n` : "") +
    `\n` +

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
