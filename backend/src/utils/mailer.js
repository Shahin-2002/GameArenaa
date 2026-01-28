import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();


export const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

export async function sendOtpEmail({ to, otp }) {
  await transporter.sendMail({
    from: process.env.GMAIL_USER,
    to,
    subject: "کد تایید ثبت‌نام - گیم آرنا",
    html: `
      <!DOCTYPE html>
      <html dir="rtl" lang="fa">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin:0;padding:0;background-color:#111827;font-family:Tahoma,Arial,sans-serif">
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#111827;padding:40px 20px">
          <tr>
            <td align="center">
              <!-- Main Container -->
              <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:linear-gradient(135deg,#1f2937 0%,#111827 100%);border-radius:16px;overflow:hidden;box-shadow:0 20px 60px rgba(139,92,246,0.3);border:1px solid #374151">
                
                <!-- Header with Logo -->
                <tr>
                  <td style="padding:40px 40px 30px;text-align:center;background:linear-gradient(135deg,#7c3aed 0%,#ec4899 100%)">
                    <div style="display:inline-block;width:64px;height:64px;background:rgba(255,255,255,0.2);border-radius:16px;margin-bottom:16px;font-size:32px;line-height:64px">
                      ⚡
                    </div>
                    <h1 style="margin:0;color:#ffffff;font-size:28px;font-weight:bold">گیم آرنا</h1>
                    <p style="margin:8px 0 0;color:rgba(255,255,255,0.9);font-size:14px">Game Arena</p>
                  </td>
                </tr>

                <!-- Content -->
                <tr>
                  <td style="padding:40px">
                    <h2 style="margin:0 0 16px;color:#ffffff;font-size:24px;font-weight:bold;text-align:center">کد تایید شما</h2>
                    <p style="margin:0 0 32px;color:#9ca3af;font-size:15px;text-align:center;line-height:1.6">
                      از اینکه گیم آرنا را انتخاب کردید متشکریم! برای تکمیل ثبت‌نام، لطفاً از کد زیر استفاده کنید:
                    </p>

                    <!-- OTP Box -->
                    <table width="100%" cellpadding="0" cellspacing="0">
                      <tr>
                        <td align="center">
                          <div style="background:linear-gradient(135deg,#7c3aed 0%,#ec4899 100%);border-radius:12px;padding:24px;display:inline-block;margin-bottom:24px">
                            <div style="font-size:42px;font-weight:bold;letter-spacing:12px;color:#ffffff;font-family:monospace">
                              ${otp}
                            </div>
                          </div>
                        </td>
                      </tr>
                    </table>

                    <!-- Warning Box -->
                    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#fef3c7;background:linear-gradient(135deg,rgba(251,191,36,0.1) 0%,rgba(245,158,11,0.1) 100%);border-radius:8px;border:1px solid rgba(245,158,11,0.3);margin-bottom:24px">
                      <tr>
                        <td style="padding:16px">
                          <p style="margin:0;color:#d97706;font-size:13px;line-height:1.6;text-align:center">
                            ⚠️ این کد تا <strong>5 دقیقه</strong> معتبر است و تنها یک‌بار قابل استفاده می‌باشد.
                          </p>
                        </td>
                      </tr>
                    </table>

                    <!-- Security Notice -->
                    <table width="100%" cellpadding="0" cellspacing="0" style="background:rgba(139,92,246,0.1);border-radius:8px;border:1px solid rgba(139,92,246,0.3)">
                      <tr>
                        <td style="padding:16px">
                          <p style="margin:0 0 8px;color:#a78bfa;font-size:13px;font-weight:bold">🔒 نکات امنیتی:</p>
                          <ul style="margin:0;padding:0 0 0 20px;color:#9ca3af;font-size:13px;line-height:1.8  dir="rtl">
                            <li>هرگز این کد را با دیگران به اشتراک نگذارید</li>
                            <li>تیم گیم آرنا هرگز از شما کد تایید نمی‌خواهد</li>
                            <li>در صورت دریافت ایمیل مشکوک، آن را نادیده بگیرید</li>
                          </ul>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="padding:32px 40px;border-top:1px solid #374151;text-align:center">
                    <p style="margin:0 0 16px;color:#6b7280;font-size:13px">
                      اگر شما درخواست این کد را نداده‌اید، لطفاً این ایمیل را نادیده بگیرید.
                    </p>
                    <div style="margin-bottom:16px">
                      <a href="#" style="color:#a78bfa;text-decoration:none;font-size:13px;margin:0 8px">تماس با پشتیبانی</a>
                      <span style="color:#374151">|</span>
                      <a href="#" style="color:#a78bfa;text-decoration:none;font-size:13px;margin:0 8px">قوانین و مقررات</a>
                      <span style="color:#374151">|</span>
                      <a href="#" style="color:#a78bfa;text-decoration:none;font-size:13px;margin:0 8px">حریم خصوصی</a>
                    </div>
                    <p style="margin:0;color:#6b7280;font-size:12px">
                      © 2026 گیم آرنا. تمامی حقوق محفوظ است.
                    </p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
  });
}

export async function sendPasswordResetOtpEmail({ to, otp }) {
  await transporter.sendMail({
    from: process.env.GMAIL_USER,
    to,
    subject: "کد تایید فراموشی رمز عبور - گیم آرنا",
    html: `
      <!DOCTYPE html>
      <html dir="rtl" lang="fa">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin:0;padding:0;background-color:#111827;font-family:Tahoma,Arial,sans-serif">
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#111827;padding:40px 20px">
          <tr>
            <td align="center">
              <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:linear-gradient(135deg,#1f2937 0%,#111827 100%);border-radius:16px;overflow:hidden;box-shadow:0 20px 60px rgba(59,130,246,0.25);border:1px solid #374151">
                <tr>
                  <td style="padding:40px 40px 30px;text-align:center;background:linear-gradient(135deg,#3b82f6 0%,#06b6d4 100%)">
                    <div style="display:inline-block;width:64px;height:64px;background:rgba(255,255,255,0.2);border-radius:16px;margin-bottom:16px;font-size:32px;line-height:64px">
                      🔐
                    </div>
                    <h1 style="margin:0;color:#ffffff;font-size:26px;font-weight:bold">بازیابی رمز عبور</h1>
                    <p style="margin:8px 0 0;color:rgba(255,255,255,0.9);font-size:14px">Game Arena</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:40px">
                    <h2 style="margin:0 0 16px;color:#ffffff;font-size:22px;font-weight:bold;text-align:center">کد تایید شما</h2>
                    <p style="margin:0 0 32px;color:#9ca3af;font-size:15px;text-align:center;line-height:1.6">
                      برای ادامه فرایند بازیابی رمز عبور، لطفاً کد زیر را وارد کنید:
                    </p>
                    <table width="100%" cellpadding="0" cellspacing="0">
                      <tr>
                        <td align="center">
                          <div style="background:linear-gradient(135deg,#3b82f6 0%,#06b6d4 100%);border-radius:12px;padding:24px;display:inline-block;margin-bottom:24px">
                            <div style="font-size:40px;font-weight:bold;letter-spacing:12px;color:#ffffff;font-family:monospace">
                              ${otp}
                            </div>
                          </div>
                        </td>
                      </tr>
                    </table>
                    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#fef3c7;background:linear-gradient(135deg,rgba(251,191,36,0.1) 0%,rgba(245,158,11,0.1) 100%);border-radius:8px;border:1px solid rgba(245,158,11,0.3);margin-bottom:24px">
                      <tr>
                        <td style="padding:16px">
                          <p style="margin:0;color:#d97706;font-size:13px;line-height:1.6;text-align:center">
                            ⚠️ این کد تا <strong>۵ دقیقه</strong> معتبر است و فقط یک‌بار قابل استفاده می‌باشد.
                          </p>
                        </td>
                      </tr>
                    </table>
                    <p style="margin:0;color:#9ca3af;font-size:13px;line-height:1.8;text-align:center">
                      اگر این درخواست از طرف شما نبوده است، لطفاً این ایمیل را نادیده بگیرید.
                    </p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:24px 40px;border-top:1px solid #374151;text-align:center">
                    <p style="margin:0;color:#6b7280;font-size:12px">
                      © 2026 گیم آرنا. تمامی حقوق محفوظ است.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
  });
}

export async function sendWelcomeEmail({ to, registeredAt }) {
  const dateText = new Date(registeredAt).toLocaleString("fa-IR", {
    dateStyle: "full",
    timeStyle: "short",
  });

  await transporter.sendMail({
    from: process.env.GMAIL_USER,
    to,
    subject: "ثبت‌نام موفق - گیم آرنا",
    html: `
      <!DOCTYPE html>
      <html dir="rtl" lang="fa">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin:0;padding:0;background-color:#111827;font-family:Tahoma,Arial,sans-serif">
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#111827;padding:40px 20px">
          <tr>
            <td align="center">
              <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:linear-gradient(135deg,#1f2937 0%,#111827 100%);border-radius:16px;overflow:hidden;box-shadow:0 20px 60px rgba(16,185,129,0.25);border:1px solid #374151">
                <tr>
                  <td style="padding:36px 40px 28px;text-align:center;background:linear-gradient(135deg,#10b981 0%,#3b82f6 100%)">
                    <div style="display:inline-block;width:56px;height:56px;background:rgba(255,255,255,0.2);border-radius:14px;margin-bottom:12px;font-size:26px;line-height:56px">
                      ✅
                    </div>
                    <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:bold">ثبت‌نام شما تکمیل شد</h1>
                    <p style="margin:8px 0 0;color:rgba(255,255,255,0.9);font-size:13px">Game Arena</p>
                  </td>
                </tr>

                <tr>
                  <td style="padding:32px 40px">
                    <p style="margin:0 0 16px;color:#e5e7eb;font-size:15px;line-height:1.8;text-align:center">
                      خوش اومدی! حساب شما با موفقیت ساخته شد.
                    </p>
                    <div style="background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.3);border-radius:10px;padding:16px;text-align:center;color:#a7f3d0;font-size:14px">
                      تاریخ ثبت‌نام: <strong style="color:#ffffff">${dateText}</strong>
                    </div>
                  </td>
                </tr>

                <tr>
                  <td style="padding:24px 40px;border-top:1px solid #374151;text-align:center">
                    <p style="margin:0;color:#9ca3af;font-size:12px">
                      اگر این ثبت‌نام توسط شما انجام نشده، این ایمیل را نادیده بگیرید.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
  });
}
