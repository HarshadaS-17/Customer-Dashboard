export const partnerWelcomeTemplate = ({ name, email, password }) => {
  return `
    <p>Hello ${name},</p>
    <p>Your account has been successfully created!</p>
    <p><strong>Login credentials:</strong></p>
    <ul>
      <li>Email: ${email}</li>
      <li>Password: ${password}</li>
    </ul>
    <p>Please use these credentials to log in to your partner dashboard.</p>
    <p>Best regards,<br/>Your Company Team</p>
  `;
};
