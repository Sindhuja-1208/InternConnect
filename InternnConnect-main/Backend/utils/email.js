import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();


const createTransporter = () => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error("EMAIL_USER and EMAIL_PASS must be set in environment variables");
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    pool: true,
    maxConnections: 5,
    maxMessages: 100,
  });
};

const transporter = createTransporter();

transporter.verify((error, success) => {
  if (error) {
    console.error("❌ Email transporter configuration error:", error);
  } else {
    console.log("✅ Email server is ready to send messages");
  }
});
const getEmailTemplate = (content) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .button { display: inline-block; padding: 12px 24px; background: #6c63ff; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="container">
        ${content}
        <div class="footer">
          <p>This is an automated email from InternConnect. Please do not reply to this email.</p>
          <p>&copy; ${new Date().getFullYear()} InternConnect. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

// =======================
// SEND VERIFICATION EMAIL
// =======================
export const sendVerificationEmail = async (user, token) => {
  try {
    // Input validation
    if (!user || !user.email || !user.name) {
      throw new Error("Invalid user object: email and name are required");
    }
    if (!token) {
      throw new Error("Verification token is required");
    }

    const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";
    const verificationLink = `${FRONTEND_URL}/verify-email/${token}`;

    const htmlContent = `
      <h2>Hello ${user.name},</h2>
      <p>Thank you for registering on InternConnect! We're excited to have you join our community.</p>
      <p>Please verify your email address by clicking the button below:</p>
      <a href="${verificationLink}" class="button">Verify Email Address</a>
      <p>Or copy and paste this link into your browser:</p>
      <p style="word-break: break-all; color: #6c63ff;">${verificationLink}</p>
      <p><strong>Important:</strong> This link will expire in 30 minutes for security reasons.</p>
      <p>If you didn't create an account with InternConnect, please ignore this email.</p>
    `;

    const mailOptions = {
      from: `"InternConnect" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: "Verify your email for InternConnect",
      html: getEmailTemplate(htmlContent),
      // Plain text fallback
      text: `Hello ${user.name},\n\nThank you for registering on InternConnect. Please verify your email by visiting: ${verificationLink}\n\nThis link will expire in 30 minutes.`,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Verification email sent to ${user.email} (Message ID: ${info.messageId})`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("❌ Failed to send verification email:", error.message);
    throw new Error(`Email sending failed: ${error.message}`);
  }
};

// =======================
// SEND PASSWORD RESET EMAIL
// =======================
export const sendPasswordResetEmail = async (user, token) => {
  try {
    // Input validation
    if (!user || !user.email || !user.name) {
      throw new Error("Invalid user object: email and name are required");
    }
    if (!token) {
      throw new Error("Reset token is required");
    }

    const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";
    const resetLink = `${FRONTEND_URL}/reset-password/${token}`;

    const htmlContent = `
      <h2>Hello ${user.name},</h2>
      <p>We received a request to reset your password for your InternConnect account.</p>
      <p>Click the button below to reset your password:</p>
      <a href="${resetLink}" class="button">Reset Password</a>
      <p>Or copy and paste this link into your browser:</p>
      <p style="word-break: break-all; color: #6c63ff;">${resetLink}</p>
      <p><strong>Security Notice:</strong></p>
      <ul>
        <li>This link will expire in 1 hour</li>
        <li>If you didn't request a password reset, please ignore this email</li>
        <li>Your password will remain unchanged unless you use this link</li>
      </ul>
      <p>If you continue to have issues, please contact our support team.</p>
    `;

    const mailOptions = {
      from: `"InternConnect" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: "Reset your password for InternConnect",
      html: getEmailTemplate(htmlContent),
      // Plain text fallback
      text: `Hello ${user.name},\n\nYou requested a password reset. Visit this link to reset your password: ${resetLink}\n\nIf you didn't request this, you can ignore this email. This link expires in 1 hour.`,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Password reset email sent to ${user.email} (Message ID: ${info.messageId})`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("❌ Failed to send password reset email:", error.message);
    throw new Error(`Email sending failed: ${error.message}`);
  }
};

// =======================
// SEND WELCOME EMAIL (Optional)
// =======================
export const sendWelcomeEmail = async (user) => {
  try {
    if (!user || !user.email || !user.name) {
      throw new Error("Invalid user object: email and name are required");
    }

    const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

    const htmlContent = `
      <h2>Welcome to InternConnect, ${user.name}! 🎉</h2>
      <p>Your email has been verified successfully. You're all set to start your journey with us!</p>
      <h3>What's next?</h3>
      <ul>
        <li>Complete your profile to stand out</li>
        <li>Browse available internship opportunities</li>
        <li>Connect with companies and mentors</li>
      </ul>
      <a href="${FRONTEND_URL}/dashboard" class="button">Go to Dashboard</a>
      <p>If you have any questions, feel free to reach out to our support team.</p>
    `;

    const mailOptions = {
      from: `"InternConnect" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: "Welcome to InternConnect!",
      html: getEmailTemplate(htmlContent),
      text: `Welcome to InternConnect, ${user.name}! Your email has been verified successfully. Visit ${FRONTEND_URL}/dashboard to get started.`,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Welcome email sent to ${user.email} (Message ID: ${info.messageId})`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("❌ Failed to send welcome email:", error.message);
    throw new Error(`Email sending failed: ${error.message}`);
  }
};

// =======================
// GRACEFUL SHUTDOWN
// =======================
export const closeTransporter = async () => {
  try {
    transporter.close();
    console.log("✅ Email transporter closed");
  } catch (error) {
    console.error("❌ Error closing transporter:", error);
  }
};