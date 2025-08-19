using QRCoder;

public class GenerisanjeQrKoda
{
    public static string GenerateQrCode(string text)
    {
        using (var qrGenerator = new QRCodeGenerator())
        {
            var qrCodeData = qrGenerator.CreateQrCode(text, QRCodeGenerator.ECCLevel.Q);
            var qrCode = new Base64QRCode(qrCodeData);
            string base64 = qrCode.GetGraphic(20);
            return $"data:image/png;base64,{base64}";
        }
    }
}