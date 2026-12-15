<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>Kata sandi diperbarui</title>
</head>
<body style="margin:0;padding:24px;background:#f4f1f8;font-family:Arial,Helvetica,sans-serif;color:#221a30;">
    <div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:14px;padding:28px;">
        <p style="margin:0 0 6px;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#7a5aa8;">
            HMPP PPKn
        </p>
        <h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;">Kata sandi Anda diperbarui</h1>

        <p style="margin:0 0 16px;font-size:14px;line-height:1.6;">
            Halo {{ $recipientName }}, kata sandi akun <b>{{ $recipientEmail }}</b> baru saja diubah
            oleh superadmin.
        </p>

        <p style="margin:0 0 8px;font-size:14px;">Kata sandi baru:</p>
        <p style="margin:0 0 20px;font-size:18px;font-weight:bold;font-family:monospace;background:#f4f1f8;padding:12px 16px;border-radius:8px;">
            {{ $newPassword }}
        </p>

        <p style="margin:0 0 20px;">
            <a href="{{ $loginUrl }}" style="display:inline-block;background:#43128f;color:#ffffff;text-decoration:none;padding:11px 20px;border-radius:999px;font-size:14px;font-weight:bold;">
                Masuk ke portal
            </a>
        </p>

        <p style="margin:0;font-size:12px;line-height:1.6;color:#6b6477;">
            Segera ganti kata sandi setelah masuk. Jika Anda tidak merasa meminta perubahan ini,
            hubungi superadmin.
        </p>
    </div>
</body>
</html>
