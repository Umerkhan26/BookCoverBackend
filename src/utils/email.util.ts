import nodemailer from 'nodemailer';

// Utility to send verification email
export const sendVerificationEmail = async (
  email: string,
  otp: string
) => {
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: `"Lumeart Studio" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Email Verification Code',
      text: `Your email verification code is: ${otp}. 
This code will expire in 10 minutes.`,
    };

    await transporter.sendMail(mailOptions);
  } catch (error: any) {
    console.error('Error sending verification email:', error.message);
    throw new Error('Failed to send verification email');
  }
};



export const sendPasswordResetEmail = async (email: string, otp: string) => {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Your Password Reset OTP',
    html: `
      <h3>Password Reset Request</h3>
      <p>Your OTP is <b>${otp}</b></p>
      <p>This OTP is valid for 10 minutes.</p>
    `,
  };

  await transporter.sendMail(mailOptions);
};
