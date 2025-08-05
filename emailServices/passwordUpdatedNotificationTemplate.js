export const passwordUpdatedNotificationTemplate = ({ name }) => {
  return `
    <p>Hello <strong>${name}</strong>,</p>
    <p>Your password has been successfully updated.</p>
    <p>If you did not perform this action, please contact support immediately.</p>
    <br/>
    <p>Regards,<br/>Loan Platform Team</p>
  `.trim();
};
