using System.Net;
using System.Net.Mail;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;

public class EmailService
{
    private readonly IConfiguration _config;

    public EmailService(IConfiguration config)
    {
        _config = config;
    }

    public async Task SendEmailAsync(string to, string subject, string body)
    {
        var smtpClient = new SmtpClient(_config["Smtp:Host"])
        {
            Port = int.Parse(_config["Smtp:Port"]),      
            Credentials = new NetworkCredential(
            _config["Smtp:User"],                    
            _config["Smtp:Pass"]                      
    ),
            EnableSsl = true                               
        };

        var message = new MailMessage
        {
            From = new MailAddress(_config["Smtp:User"]),
            Subject = subject,
            Body = body,
            IsBodyHtml = true
        };

        message.To.Add(to);

        await smtpClient.SendMailAsync(message);
    }
}
