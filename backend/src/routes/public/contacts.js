const express_1 = require("express");
const database_1 = require("../../config/database");
const api_response_1 = require("../../utils/api-response");
const mailer_1 = require("../../utils/mailer");
const site_settings_1 = require("../../utils/site-settings");
const router = express_1.Router();
router.post('/', async (req, res) => {
    try {
        const { first_name, last_name, email, company, service, budget, message } = req.body;
        if (!first_name || !last_name || !email || !message) {
            return api_response_1.error(res, 'Missing required fields: first_name, last_name, email, message');
        }
        const [id] = await database_1.db('contacts').insert({
            first_name,
            last_name,
            email,
            company: company || null,
            service: service || null,
            budget: budget || null,
            message,
            status: 'unread',
            created_at: database_1.db.fn.now(),
            updated_at: database_1.db.fn.now(),
        });
        try {
            const settings = await site_settings_1.getSettingsMap(['contact_email', 'company_name']);
            const contactEmail = settings.contact_email || 'contact@softechinc.ai';
            const companyName = settings.company_name || 'Softech Inc';
            await mailer_1.sendMail({
                to: contactEmail,
                subject: `New contact enquiry from ${first_name} ${last_name}`,
                replyTo: email,
                html: `
          <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111827;">
            <h2 style="margin-bottom: 12px;">New contact message for ${companyName}</h2>
            <p><strong>Name:</strong> ${first_name} ${last_name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Company:</strong> ${company || 'N/A'}</p>
            <p><strong>Service:</strong> ${service || 'N/A'}</p>
            <p><strong>Budget:</strong> ${budget || 'N/A'}</p>
            <p><strong>Message:</strong></p>
            <div style="padding: 12px; border: 1px solid #e5e7eb; border-radius: 8px; white-space: pre-wrap;">${message}</div>
          </div>
        `,
                text: [
                    `New contact message for ${companyName}`,
                    `Name: ${first_name} ${last_name}`,
                    `Email: ${email}`,
                    `Company: ${company || 'N/A'}`,
                    `Service: ${service || 'N/A'}`,
                    `Budget: ${budget || 'N/A'}`,
                    '',
                    message,
                ].join('\n'),
            });
        }
        catch (mailError) {
            console.error('Contact notification email failed:', mailError);
        }
        return api_response_1.created(res, { data: { id }, message: 'Contact message sent successfully' });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
module.exports = router;
