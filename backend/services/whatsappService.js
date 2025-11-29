// Simulasi Service WhatsApp
// Di production, Anda bisa mengganti ini dengan library seperti 'whatsapp-web.js' atau API Twilio/Fonnte

const sendWhatsAppMessage = async (phone, message) => {
  return new Promise((resolve) => {
    // Simulasi delay jaringan agar terasa nyata
    setTimeout(() => {
      // console.log(`[WA SENT] To: ${phone} | Msg: "${message}"`);
      resolve(true);
    }, 100); 
  });
};

const broadcastMessage = async (leads, messageTemplate) => {
  let successCount = 0;
  console.log(`🚀 Memulai Broadcast ke ${leads.length} nomor...`);

  // Menggunakan Promise.all untuk pengiriman paralel (lebih cepat)
  const promises = leads.map(async (lead) => {
    if (lead.telepon) {
      // Personalization: Ganti {nama} dengan nama nasabah
      const personalizedMsg = messageTemplate.replace(/{nama}/g, lead.nama);
      await sendWhatsAppMessage(lead.telepon, personalizedMsg);
      successCount++;
    }
  });

  await Promise.all(promises);
  console.log(`✅ Broadcast Selesai. Terkirim: ${successCount}`);
  return successCount;
};

module.exports = { sendWhatsAppMessage, broadcastMessage };