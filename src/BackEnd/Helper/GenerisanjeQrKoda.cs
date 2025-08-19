using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using QRCoder;

namespace BackEnd.Helper;


    public class GenerisanjeQrKoda
    {
        public static string GenerateQrCode(string text)
        {
            using (var qrGenerator = new QRCodeGenerator())
            {
                var qrCodeData = qrGenerator.CreateQrCode(text, QRCodeGenerator.ECCLevel.Q);
                var qrCode = new QRCode(qrCodeData);

                using (Bitmap qrBitmap = qrCode.GetGraphic(20))
                {
                    using (var ms = new MemoryStream())
                    {
                        qrBitmap.Save(ms, ImageFormat.Png);
                        var base64 = Convert.ToBase64String(ms.ToArray());
                        return $"data:image/png;base64,{base64}";
                    }
                }
            }
        }
    }

