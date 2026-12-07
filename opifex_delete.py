import requests
import time
import os
import sys

# ─────────────────────────────────────────────
#   OPİFEX DELETE - Discord DM Mesaj Silici
# ─────────────────────────────────────────────

DISCORD_API = "https://discord.com/api/v9"


def enable_windows_ansi():
    if os.name == "nt":
        os.system("")


def clear():
    os.system("cls" if os.name == "nt" else "clear")


def banner():
    clear()
    print("\033[95m")
    print("  ╔════════════════════════════════════════════════════╗")
    print("  ║                                                    ║")
    print("  ║     ██████╗ ██████╗ ██╗███████╗███████╗██╗  ██╗    ║")
    print("  ║    ██╔═══██╗██╔══██╗██║██╔════╝██╔════╝╚██╗██╔╝    ║")
    print("  ║    ██║   ██║██████╔╝██║█████╗  █████╗   ╚███╔╝     ║")
    print("  ║    ██║   ██║██╔═══╝ ██║██╔══╝  ██╔══╝   ██╔██╗     ║")
    print("  ║    ╚██████╔╝██║     ██║██║     ███████╗██╔╝ ██╗    ║")
    print("  ║     ╚═════╝ ╚═╝     ╚═╝╚═╝     ╚══════╝╚═╝  ╚═╝    ║")
    print("  ║                                                    ║")
    print("  ║                    D E L E T E                     ║")
    print("  ║              Discord DM Mesaj Silici               ║")
    print("  ║                                                    ║")
    print("  ╚════════════════════════════════════════════════════╝")
    print("\033[0m")
    print()


def get_headers(token):
    return {
        "Authorization": token,
        "Content-Type": "application/json",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
    }


def validate_token(token):
    """Token'in geçerli olup olmadığını kontrol et."""
    r = requests.get(f"{DISCORD_API}/users/@me", headers=get_headers(token))
    if r.status_code == 200:
        return r.json()
    return None


def get_dm_channel(token, user_id):
    """Belirtilen kullanıcı ile DM kanalını bul veya oluştur."""
    payload = {"recipient_id": user_id}
    r = requests.post(f"{DISCORD_API}/users/@me/channels", headers=get_headers(token), json=payload)
    if r.status_code == 200:
        return r.json()
    return None


def search_messages(token, channel_id, author_id):
    """Kanaldaki tüm mesajları tara ve yazarın mesajlarını bul."""
    messages_to_delete = []
    before = None
    total_scanned = 0

    print(f"\n\033[93m  [*] Mesajlar taranıyor...\033[0m")

    while True:
        url = f"{DISCORD_API}/channels/{channel_id}/messages?limit=100"
        if before:
            url += f"&before={before}"

        r = requests.get(url, headers=get_headers(token))

        if r.status_code == 429:
            retry_after = r.json().get("retry_after", 1)
            print(f"\033[93m  [!] Rate limit - {retry_after:.1f}s bekleniyor...\033[0m")
            time.sleep(retry_after)
            continue

        if r.status_code != 200:
            print(f"\033[91m  [!] Mesajlar alınırken hata: {r.status_code}\033[0m")
            break

        batch = r.json()
        if not batch:
            break

        for msg in batch:
            total_scanned += 1
            if msg["author"]["id"] == author_id:
                messages_to_delete.append(msg["id"])

        before = batch[-1]["id"]

        sys.stdout.write(f"\r\033[96m  [*] Taranan: {total_scanned} | Silinecek: {len(messages_to_delete)}\033[0m")
        sys.stdout.flush()

        time.sleep(0.3)

    print()
    return messages_to_delete


def delete_messages(token, channel_id, message_ids):
    """Mesajları tek tek sil."""
    total = len(message_ids)
    deleted = 0
    failed = 0

    print(f"\n\033[93m  [*] {total} mesaj siliniyor...\033[0m\n")

    for msg_id in message_ids:
        while True:
            r = requests.delete(
                f"{DISCORD_API}/channels/{channel_id}/messages/{msg_id}",
                headers=get_headers(token)
            )

            if r.status_code == 204:
                deleted += 1
                sys.stdout.write(
                    f"\r\033[92m  [✓] Silindi: {deleted}/{total} | "
                    f"\033[91mBaşarısız: {failed}\033[0m"
                )
                sys.stdout.flush()
                break
            elif r.status_code == 429:
                retry_after = r.json().get("retry_after", 1)
                sys.stdout.write(
                    f"\r\033[93m  [!] Rate limit - {retry_after:.1f}s bekleniyor...          \033[0m"
                )
                sys.stdout.flush()
                time.sleep(retry_after)
                continue
            else:
                failed += 1
                sys.stdout.write(
                    f"\r\033[92m  [✓] Silindi: {deleted}/{total} | "
                    f"\033[91mBaşarısız: {failed}\033[0m"
                )
                sys.stdout.flush()
                break

        time.sleep(0.5)

    print()
    return deleted, failed


def main():
    enable_windows_ansi()
    banner()

    # ── Token Girişi ──
    print("\033[97m  ┌─────────────────────────────────────┐")
    print("  │       HESAP TOKEN GİRİŞİ            │")
    print("  └─────────────────────────────────────┘\033[0m")
    print()
    token = input("\033[96m  [>] Token: \033[0m").strip()

    if not token:
        print("\033[91m  [!] Token boş olamaz!\033[0m")
        input("\n  Çıkmak için Enter'a bas...")
        return

    # ── Token Doğrulama ──
    print(f"\n\033[93m  [*] Token doğrulanıyor...\033[0m")
    user_info = validate_token(token)

    if not user_info:
        print("\033[91m  [✗] Geçersiz token! Lütfen doğru bir token girin.\033[0m")
        input("\n  Çıkmak için Enter'a bas...")
        return

    username = f"{user_info['username']}#{user_info.get('discriminator', '0')}"
    my_id = user_info["id"]
    print(f"\033[92m  [✓] Giriş başarılı: {username} ({my_id})\033[0m")

    # ── Kullanıcı ID Girişi ──
    print()
    print("\033[97m  ┌─────────────────────────────────────┐")
    print("  │     HEDEF KULLANICI ID GİRİŞİ       │")
    print("  └─────────────────────────────────────┘\033[0m")
    print()
    target_user_id = input("\033[96m  [>] Kullanıcı ID: \033[0m").strip()

    if not target_user_id:
        print("\033[91m  [!] Kullanıcı ID boş olamaz!\033[0m")
        input("\n  Çıkmak için Enter'a bas...")
        return

    if not target_user_id.isdigit():
        print("\033[91m  [!] Geçersiz kullanıcı ID! Sadece rakam olmalıdır.\033[0m")
        input("\n  Çıkmak için Enter'a bas...")
        return

    # ── DM Kanalını Bul ──
    print(f"\n\033[93m  [*] DM kanalı aranıyor...\033[0m")
    dm_channel = get_dm_channel(token, target_user_id)

    if not dm_channel:
        print("\033[91m  [✗] DM kanalı bulunamadı! Bu kullanıcıyla hiç mesajlaşmamış olabilirsiniz.\033[0m")
        input("\n  Çıkmak için Enter'a bas...")
        return

    channel_id = dm_channel["id"]
    recipients = dm_channel.get("recipients", [])
    if recipients:
        target_name = f"{recipients[0]['username']}#{recipients[0].get('discriminator', '0')}"
    else:
        target_name = target_user_id

    print(f"\033[92m  [✓] DM kanalı bulundu: {target_name}\033[0m")

    # ── Mesajları Tara ──
    message_ids = search_messages(token, channel_id, my_id)

    if not message_ids:
        print(f"\n\033[93m  [!] Bu kullanıcıya gönderilmiş mesaj bulunamadı.\033[0m")
        input("\n  Çıkmak için Enter'a bas...")
        return

    # ── Onay ──
    print(f"\n\033[97m  ┌─────────────────────────────────────┐")
    print(f"  │  {len(message_ids):>5} mesaj bulundu!                │")
    print(f"  └─────────────────────────────────────┘\033[0m")
    print()
    confirm = input(f"\033[93m  [?] {len(message_ids)} mesaj silinecek. Onaylıyor musunuz? (e/h): \033[0m").strip().lower()

    if confirm != "e":
        print("\033[91m  [!] İşlem iptal edildi.\033[0m")
        input("\n  Çıkmak için Enter'a bas...")
        return

    # ── Mesajları Sil ──
    deleted, failed = delete_messages(token, channel_id, message_ids)

    # ── Sonuç ──
    print()
    print("\033[97m  ╔════════════════════════════════════════╗")
    print("  ║             İŞLEM TAMAMLANDI          ║")
    print("  ╠════════════════════════════════════════╣")
    print(f"  ║  \033[92mSilinen  : {deleted:<26}\033[97m  ║")
    print(f"  ║  \033[91mBaşarısız: {failed:<26}\033[97m  ║")
    print(f"  ║  \033[96mToplam   : {len(message_ids):<26}\033[97m  ║")
    print("  ╚════════════════════════════════════════╝\033[0m")
    print()
    input("  Çıkmak için Enter'a bas...")


if __name__ == "__main__":
    main()
