import os
import time
import json
import urllib.request
import urllib.parse

TOKEN = os.environ["TELEGRAM_BOT_TOKEN"]

API = f"https://api.telegram.org/bot{TOKEN}"


def telegram_request(method, params=None):
    if params is None:
        params = {}

    data = urllib.parse.urlencode(params).encode("utf-8")

    request = urllib.request.Request(
        f"{API}/{method}",
        data=data,
        method="POST"
    )

    with urllib.request.urlopen(request, timeout=40) as response:
        return json.loads(response.read().decode("utf-8"))


def send_message(chat_id, text):
    telegram_request(
        "sendMessage",
        {
            "chat_id": chat_id,
            "text": text
        }
    )


def process_update(update):
    message = update.get("message", {})

    if not message:
        return

    chat = message.get("chat", {})
    chat_id = chat.get("id")

    if not chat_id:
        return

    text = message.get("text", "").strip()

    if text == "/start":
        send_message(
            chat_id,
            "🤖 Borsa Analiz Pro Bot aktif! 🔥\n\n"
            "Hoş geldin kral.\n\n"
            "Komutlar:\n"
            "/piyasa - Piyasa özeti\n"
            "/dolar - Dolar\n"
            "/altin - Altın\n"
            "/btc - Bitcoin\n"
            "/haber - Haberler\n"
            "/help - Yardım"
        )

    elif text == "/help":
        send_message(
            chat_id,
            "📊 BORSA ANALİZ PRO\n\n"
            "Şimdilik temel bot hazır.\n\n"
            "/piyasa\n"
            "/dolar\n"
            "/altin\n"
            "/btc\n"
            "/haber\n\n"
            "Bir sonraki aşamada gerçek piyasa "
            "verilerini bağlayacağız."
        )

    elif text == "/piyasa":
        send_message(
            chat_id,
            "📊 PİYASA\n\n"
            "Gerçek piyasa verileri bir sonraki "
            "aşamada bağlanacak. 🚀"
        )

    elif text == "/dolar":
        send_message(
            chat_id,
            "💵 DOLAR\n\n"
            "Gerçek kur verisi yakında bağlanacak."
        )

    elif text == "/altin":
        send_message(
            chat_id,
            "🥇 ALTIN\n\n"
            "Gerçek altın verisi yakında bağlanacak."
        )

    elif text == "/btc":
        send_message(
            chat_id,
            "₿ BITCOIN\n\n"
            "Gerçek Bitcoin verisi yakında bağlanacak."
        )

    elif text == "/haber":
        send_message(
            chat_id,
            "📰 HABERLER\n\n"
            "Haber sistemi yakında bağlanacak."
        )

    else:
        send_message(
            chat_id,
            "🤔 Bu komutu tanımıyorum kral.\n\n"
            "/help yaz."
        )


def main():
    print("🤖 Borsa Analiz Pro Telegram Bot başladı.")

    offset = 0

    while True:
        try:
            result = telegram_request(
                "getUpdates",
                {
                    "offset": offset,
                    "timeout": 30
                }
            )

            if not result.get("ok"):
                print("Telegram API hatası:", result)
                time.sleep(5)
                continue

            updates = result.get("result", [])

            for update in updates:
                offset = update["update_id"] + 1

                try:
                    process_update(update)
                except Exception as error:
                    print("Mesaj işleme hatası:", error)

        except Exception as error:
            print("Bağlantı hatası:", error)
            time.sleep(5)


if __name__ == "__main__":
    main()
