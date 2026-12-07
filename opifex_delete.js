const readline = require("readline");
const https = require("https");

// ─────────────────────────────────────────────
//   OPİFEX DELETE - Discord DM Mesaj Silici
// ─────────────────────────────────────────────

const DISCORD_API = "discord.com";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function ask(question) {
  return new Promise((resolve) => rl.question(question, resolve));
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function clear() {
  process.stdout.write("\x1b[2J\x1b[0f");
}

function banner() {
  clear();
  console.log("\x1b[95m");
  console.log("  ╔════════════════════════════════════════════════════╗");
  console.log("  ║                                                    ║");
  console.log("  ║     ██████╗ ██████╗ ██╗███████╗███████╗██╗  ██╗    ║");
  console.log("  ║    ██╔═══██╗██╔══██╗██║██╔════╝██╔════╝╚██╗██╔╝    ║");
  console.log("  ║    ██║   ██║██████╔╝██║█████╗  █████╗   ╚███╔╝     ║");
  console.log("  ║    ██║   ██║██╔═══╝ ██║██╔══╝  ██╔══╝   ██╔██╗     ║");
  console.log("  ║    ╚██████╔╝██║     ██║██║     ███████╗██╔╝ ██╗    ║");
  console.log("  ║     ╚═════╝ ╚═╝     ╚═╝╚═╝     ╚══════╝╚═╝  ╚═╝    ║");
  console.log("  ║                                                    ║");
  console.log("  ║                    D E L E T E                     ║");
  console.log("  ║              Discord DM Mesaj Silici               ║");
  console.log("  ║                                                    ║");
  console.log("  ╚════════════════════════════════════════════════════╝");
  console.log("\x1b[0m");
  console.log();
}

// ── HTTP İstek Fonksiyonu ──
function apiRequest(method, path, token, body = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: DISCORD_API,
      port: 443,
      path: `/api/v9${path}`,
      method: method,
      headers: {
        Authorization: token,
        "Content-Type": "application/json",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    };

    const req = https.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        let parsed = null;
        if (data) {
          try {
            parsed = JSON.parse(data);
          } catch {
            parsed = null;
          }
        }
        resolve({
          status: res.statusCode,
          data: parsed,
          headers: res.headers,
        });
      });
    });

    req.on("error", reject);

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

// ── Token Doğrulama ──
async function validateToken(token) {
  const res = await apiRequest("GET", "/users/@me", token);
  if (res.status === 200) return res.data;
  return null;
}

// ── DM Kanalını Bul ──
async function getDMChannel(token, userId) {
  const res = await apiRequest("POST", "/users/@me/channels", token, {
    recipient_id: userId,
  });
  if (res.status === 200) return res.data;
  return null;
}

// ── Mesajları Tara ──
async function searchMessages(token, channelId, authorId) {
  const messagesToDelete = [];
  let before = null;
  let totalScanned = 0;

  console.log(`\n\x1b[93m  [*] Mesajlar taranıyor...\x1b[0m`);

  while (true) {
    let path = `/channels/${channelId}/messages?limit=100`;
    if (before) path += `&before=${before}`;

    const res = await apiRequest("GET", path, token);

    if (res.status === 429) {
      const retryAfter = (res.data && res.data.retry_after) || 1;
      process.stdout.write(
        `\r\x1b[93m  [!] Rate limit - ${retryAfter.toFixed(1)}s bekleniyor...\x1b[0m`
      );
      await sleep(retryAfter * 1000);
      continue;
    }

    if (res.status !== 200) {
      console.log(
        `\x1b[91m  [!] Mesajlar alınırken hata: ${res.status}\x1b[0m`
      );
      break;
    }

    const batch = res.data;
    if (!batch || batch.length === 0) break;

    for (const msg of batch) {
      totalScanned++;
      if (msg.author.id === authorId) {
        messagesToDelete.push(msg.id);
      }
    }

    before = batch[batch.length - 1].id;

    process.stdout.write(
      `\r\x1b[96m  [*] Taranan: ${totalScanned} | Silinecek: ${messagesToDelete.length}\x1b[0m`
    );

    await sleep(300);
  }

  console.log();
  return messagesToDelete;
}

// ── Mesajları Sil ──
async function deleteMessages(token, channelId, messageIds) {
  const total = messageIds.length;
  let deleted = 0;
  let failed = 0;

  console.log(`\n\x1b[93m  [*] ${total} mesaj siliniyor...\x1b[0m\n`);

  for (const msgId of messageIds) {
    while (true) {
      const res = await apiRequest(
        "DELETE",
        `/channels/${channelId}/messages/${msgId}`,
        token
      );

      if (res.status === 204) {
        deleted++;
        process.stdout.write(
          `\r\x1b[92m  [✓] Silindi: ${deleted}/${total} | \x1b[91mBaşarısız: ${failed}\x1b[0m`
        );
        break;
      } else if (res.status === 429) {
        const retryAfter = (res.data && res.data.retry_after) || 1;
        process.stdout.write(
          `\r\x1b[93m  [!] Rate limit - ${retryAfter.toFixed(1)}s bekleniyor...          \x1b[0m`
        );
        await sleep(retryAfter * 1000);
        continue;
      } else {
        failed++;
        process.stdout.write(
          `\r\x1b[92m  [✓] Silindi: ${deleted}/${total} | \x1b[91mBaşarısız: ${failed}\x1b[0m`
        );
        break;
      }
    }

    await sleep(500);
  }

  console.log();
  return { deleted, failed };
}

// ── Ana Fonksiyon ──
async function main() {
  banner();

  // ── Token Girişi ──
  console.log("\x1b[97m  ┌─────────────────────────────────────┐");
  console.log("  │       HESAP TOKEN GİRİŞİ            │");
  console.log("  └─────────────────────────────────────┘\x1b[0m");
  console.log();

  const token = (await ask("\x1b[96m  [>] Token: \x1b[0m")).trim();

  if (!token) {
    console.log("\x1b[91m  [!] Token boş olamaz!\x1b[0m");
    await ask("\n  Çıkmak için Enter'a bas...");
    rl.close();
    return;
  }

  // ── Token Doğrulama ──
  console.log(`\n\x1b[93m  [*] Token doğrulanıyor...\x1b[0m`);
  const userInfo = await validateToken(token);

  if (!userInfo) {
    console.log(
      "\x1b[91m  [✗] Geçersiz token! Lütfen doğru bir token girin.\x1b[0m"
    );
    await ask("\n  Çıkmak için Enter'a bas...");
    rl.close();
    return;
  }

  const username = `${userInfo.username}#${userInfo.discriminator || "0"}`;
  const myId = userInfo.id;
  console.log(`\x1b[92m  [✓] Giriş başarılı: ${username} (${myId})\x1b[0m`);

  // ── Kullanıcı ID Girişi ──
  console.log();
  console.log("\x1b[97m  ┌─────────────────────────────────────┐");
  console.log("  │     HEDEF KULLANICI ID GİRİŞİ       │");
  console.log("  └─────────────────────────────────────┘\x1b[0m");
  console.log();

  const targetUserId = (
    await ask("\x1b[96m  [>] Kullanıcı ID: \x1b[0m")
  ).trim();

  if (!targetUserId) {
    console.log("\x1b[91m  [!] Kullanıcı ID boş olamaz!\x1b[0m");
    await ask("\n  Çıkmak için Enter'a bas...");
    rl.close();
    return;
  }

  if (!/^\d+$/.test(targetUserId)) {
    console.log(
      "\x1b[91m  [!] Geçersiz kullanıcı ID! Sadece rakam olmalıdır.\x1b[0m"
    );
    await ask("\n  Çıkmak için Enter'a bas...");
    rl.close();
    return;
  }

  // ── DM Kanalını Bul ──
  console.log(`\n\x1b[93m  [*] DM kanalı aranıyor...\x1b[0m`);
  const dmChannel = await getDMChannel(token, targetUserId);

  if (!dmChannel) {
    console.log(
      "\x1b[91m  [✗] DM kanalı bulunamadı! Bu kullanıcıyla hiç mesajlaşmamış olabilirsiniz.\x1b[0m"
    );
    await ask("\n  Çıkmak için Enter'a bas...");
    rl.close();
    return;
  }

  const channelId = dmChannel.id;
  const recipients = dmChannel.recipients || [];
  let targetName = targetUserId;
  if (recipients.length > 0) {
    targetName = `${recipients[0].username}#${recipients[0].discriminator || "0"}`;
  }

  console.log(`\x1b[92m  [✓] DM kanalı bulundu: ${targetName}\x1b[0m`);

  // ── Mesajları Tara ──
  const messageIds = await searchMessages(token, channelId, myId);

  if (messageIds.length === 0) {
    console.log(
      `\n\x1b[93m  [!] Bu kullanıcıya gönderilmiş mesaj bulunamadı.\x1b[0m`
    );
    await ask("\n  Çıkmak için Enter'a bas...");
    rl.close();
    return;
  }

  // ── Onay ──
  console.log(
    `\n\x1b[97m  ┌─────────────────────────────────────┐`
  );
  console.log(
    `  │  ${String(messageIds.length).padStart(5)} mesaj bulundu!                │`
  );
  console.log(
    `  └─────────────────────────────────────┘\x1b[0m`
  );
  console.log();

  const confirm = (
    await ask(
      `\x1b[93m  [?] ${messageIds.length} mesaj silinecek. Onaylıyor musunuz? (e/h): \x1b[0m`
    )
  )
    .trim()
    .toLowerCase();

  if (confirm !== "e") {
    console.log("\x1b[91m  [!] İşlem iptal edildi.\x1b[0m");
    await ask("\n  Çıkmak için Enter'a bas...");
    rl.close();
    return;
  }

  // ── Mesajları Sil ──
  const { deleted, failed } = await deleteMessages(
    token,
    channelId,
    messageIds
  );

  // ── Sonuç ──
  console.log();
  console.log("\x1b[97m  ╔════════════════════════════════════════╗");
  console.log("  ║             İŞLEM TAMAMLANDI          ║");
  console.log("  ╠════════════════════════════════════════╣");
  console.log(
    `  ║  \x1b[92mSilinen  : ${String(deleted).padEnd(26)}\x1b[97m  ║`
  );
  console.log(
    `  ║  \x1b[91mBaşarısız: ${String(failed).padEnd(26)}\x1b[97m  ║`
  );
  console.log(
    `  ║  \x1b[96mToplam   : ${String(messageIds.length).padEnd(26)}\x1b[97m  ║`
  );
  console.log("  ╚════════════════════════════════════════╝\x1b[0m");
  console.log();

  await ask("  Çıkmak için Enter'a bas...");
  rl.close();
}

main().catch((err) => {
  console.error("\x1b[91m  [!] Beklenmeyen hata:\x1b[0m", err.message);
  process.exit(1);
});
