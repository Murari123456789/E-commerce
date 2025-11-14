const nodemailer = require("nodemailer");
const asyncHandler = require("express-async-handler");

const sendEmail = asyncHandler(async (data) => {
  try {
    if (!process.env.MAIL_ID || !process.env.MP) {
      throw new Error("Email configuration is missing. Please set MAIL_ID and MP environment variables.");
    }

    if (!data.to || !data.subject) {
      throw new Error("Email recipient and subject are required");
    }

    // Validate email configuration
    const transporter = nodemailer.createTransport({
      service: "gmail",
      host: "smtp.gmail.com",
      port: 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.MAIL_ID,
        pass: process.env.MP,
      },
      tls: {
        rejectUnauthorized: false
      }
    });

    const mailOptions = {
      from: `"Core Store" <${process.env.MAIL_ID}>`,
      to: data.to,
      subject: data.subject,
      text: data.text,
      html: data.html,
    };

    const info = await transporter.sendMail(mailOptions);
    return info;
  } catch (error) {
    console.error("Error sending email:", error);
    
    // Provide helpful error messages for common Gmail authentication issues
    if (error.message && (error.message.includes("Invalid login") || error.message.includes("535"))) {
      const errorMsg = 
        "❌ Gmail Authentication Failed!\n\n" +
        "Your current App Password is not working. Follow these steps:\n\n" +
        "STEP 1: Enable 2-Step Verification\n" +
        "   → Go to: https://myaccount.google.com/security\n" +
        "   → Enable '2-Step Verification' (REQUIRED)\n\n" +
        "STEP 2: Generate NEW App Password\n" +
        "   → Go to: https://myaccount.google.com/apppasswords\n" +
        "   → Delete old 'Core Store' password (if exists)\n" +
        "   → Select 'Mail' → 'Other (Custom name)' → 'Core Store'\n" +
        "   → Click 'Generate' and copy the 16-character password\n\n" +
        "STEP 3: Update .env File\n" +
        "   → Open: backend/.env\n" +
        "   → Find: MP=dwijkfuxdtmdyvtq\n" +
        "   → Replace with: MP=your_new_16_char_password (NO SPACES!)\n\n" +
        "STEP 4: Restart Server\n" +
        "   → Stop server (Ctrl+C)\n" +
        "   → Start again: npm start\n\n" +
        "STEP 5: Restart Server\n" +
        "   → Stop server (Ctrl+C)\n" +
        "   → Start again: npm start";
      
      throw new Error(errorMsg);
    }
    
    throw new Error(`Failed to send email: ${error.message}`);
  }
});

module.exports = sendEmail;