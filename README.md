<div align="center">

# OPİFEX DELETE

**Discord DM Mesaj Silici (Node.js & Python)**

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.8%2B-3776AB?style=for-the-badge&logo=python&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)
![Disclaimer](https://img.shields.io/badge/Ama%C3%A7-E%C4%9Fitim%20%26%20Test-8B5CF6?style=for-the-badge)
[![Opifex](https://img.shields.io/badge/Web-opifex.com.tr-7C3AED?style=for-the-badge)](https://opifex.com.tr/)

</div>

---

> [!CAUTION]
> ### Yasal Uyarı & Sorumluluk Reddi (Disclaimer)
>
> - **Bu proje yalnızca eğitim ve araştırma amaçlı (for educational purposes only) geliştirilmiştir.**
> - Kullanıcı hesaplarını (*user token / selfbot*) üçüncü parti yazılımlarla otomatikleştirmek **Discord Hizmet Şartları'na (Terms of Service - ToS)** açıkça aykırıdır ve **yasaktır**.
> - Bu aracın Discord üzerinde kullanılması hesabınızın uyarılmasına, kısıtlanmasına veya **kalıcı olarak kapatılmasına (ban/termination)** yol açabilir.
> - Yazılımın kullanımından doğabilecek her türlü risk ve yasal/hesap sorumluluğu **tamamen kullanıcıya aittir**. Geliştirici hiçbir şekilde sorumluluk kabul etmez.
> - **Token Güvenliği:** Hesap tokenlerinizi asla başkalarıyla paylaşmayın ve herkese açık (*public*) GitHub depolarına yüklemeyin.

---

## Önizleme

<div align="center">
  <img src="assets/cli-preview.svg?v=2" alt="OPİFEX DELETE Terminal Önizleme" width="100%" />
</div>

## Özellikler

- **Toplu DM Mesaj Silme:** Belirttiğiniz kullanıcı ID'si ile olan DM kanalındaki yalnızca **kendi gönderdiğiniz** mesajları tarar ve siler.
- **Otomatik Rate-Limit Yönetimi:** Discord `429 Too Many Requests` yanıtlarında `retry_after` süresini otomatik bekler.
- **Onay Adımı & Canlı Sayaç:** Silme başlamadan önce bulunan mesaj sayısını gösterip onay ister; işlem sırasında canlı ilerleme ve özet sunar.
- **Bağımlılıksız Node.js Sürümü:** Yerleşik `https` ve `readline` modülleriyle `npm install` gerekmeden çalışır.

## Dosya Yapısı

| Dosya | Açıklama |
| :--- | :--- |
| `opifex_delete.js` | Node.js sürümü (ek paket gerektirmez) |
| `opifex_delete.py` | Python sürümü (`requests`) |
| `OPIFEX_DELETE.bat` | Windows için tek tıkla Node.js başlatıcı |
| `assets/cli-preview.svg` | Terminal önizleme görseli |
| `package.json` | Proje bilgileri ve `npm start` betiği |
| `requirements.txt` | Python bağımlılık listesi |

## Kurulum & Çalıştırma

### Node.js Sürümü (Önerilen)

- **Gereksinim:** Node.js v18 veya üzeri
- Windows'ta `OPIFEX_DELETE.bat` dosyasına çift tıklayabilir veya terminalden çalıştırabilirsiniz:

```bash
node opifex_delete.js
```

### Python Sürümü

- **Gereksinim:** Python 3.8+ ve `requests`

```bash
pip install -r requirements.txt
python opifex_delete.py
```

## Lisans

Bu proje [MIT Lisansı](LICENSE) ile lisanslanmıştır.

---

<div align="center">

⚡ **[Opifex](https://opifex.com.tr/)** tarafından geliştirildi · Daha fazla proje ve araç için **[opifex.com.tr](https://opifex.com.tr/)** adresini ziyaret edin.

</div>
