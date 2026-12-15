<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>Akun Anda sudah aktif</title>
</head>
<body style="margin:0;padding:24px;background:#f4f1f8;font-family:Arial,Helvetica,sans-serif;color:#221a30;">
    <div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:14px;padding:28px;">
        <p style="margin:0 0 6px;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#7a5aa8;">
            HMPP PPKn
        </p>
        <h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;">Pendaftaran Anda disetujui</h1>

        <p style="margin:0 0 16px;font-size:14px;line-height:1.6;">
            Halo {{ $recipientName }}, akun Anda sudah diverifikasi oleh superadmin. Gunakan data
            berikut untuk masuk.
        </p>

        <table role="presentation" style="width:100%;border-collapse:collapse;margin:0 0 16px;font-size:14px;">
            <tr>
                <td style="padding:8px 0;color:#6b6477;width:40%;">Surel</td>
                <td style="padding:8px 0;font-weight:bold;">{{ $recipientEmail }}</td>
            </tr>
            <tr>
                <td style="padding:8px 0;color:#6b6477;">Kata sandi</td>
                <td style="padding:8px 0;font-weight:bold;font-family:monospace;">{{ $plainPassword }}</td>
            </tr>
            <tr>
                <td style="padding:8px 0;color:#6b6477;">Peran</td>
                <td style="padding:8px 0;">{{ $roleLabel }}</td>
            </tr>
        </table>

        <p style="margin:0 0 20px;">
            <a href="{{ $loginUrl }}" style="display:inline-block;background:#43128f;color:#ffffff;text-decoration:none;padding:11px 20px;border-radius:999px;font-size:14px;font-weight:bold;">
                Masuk ke portal
            </a>
        </p>

        <p style="margin:0;font-size:12px;line-height:1.6;color:#6b6477;">
            Segera ganti kata sandi setelah masuk melalui panel akun Anda. Jangan membagikan kata
            sandi ini kepada siapa pun. Jika Anda tidak merasa mendaftar, abaikan surel ini.
        </p>
    </div>
</body>
</html>
