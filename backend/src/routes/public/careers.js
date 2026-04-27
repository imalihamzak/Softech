const express_1 = require("express");
const database_1 = require("../../config/database");
const api_response_1 = require("../../utils/api-response");
const json_parse_1 = require("../../utils/json-parse");
const upload_1 = require("../../middleware/upload");
const mailer_1 = require("../../utils/mailer");
const site_settings_1 = require("../../utils/site-settings");
const router = express_1.Router();
const JOB_JSON_FIELDS = ['skills', 'benefits'];
const OPEN_JSON_FIELDS = ['requirements', 'responsibilities', 'benefits'];
router.get('/positions', async (_req, res) => {
    try {
        const rows = await database_1.db('job_positions').where('is_active', true).orderBy('sort_order');
        const data = rows.map((r) => json_parse_1.parseJsonFields(r, JOB_JSON_FIELDS));
        return api_response_1.success(res, { data });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
router.get('/positions/:slug', async (req, res) => {
    try {
        const row = await database_1.db('job_positions').where('slug', req.params.slug).where('is_active', true).first();
        if (!row)
            return api_response_1.notFound(res, 'Position not found');
        return api_response_1.success(res, { data: json_parse_1.parseJsonFields(row, JOB_JSON_FIELDS) });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
router.get('/open-positions', async (_req, res) => {
    try {
        const rows = await database_1.db('open_positions').where('is_active', true).orderBy('sort_order');
        const data = rows.map((r) => json_parse_1.parseJsonFields(r, OPEN_JSON_FIELDS));
        return api_response_1.success(res, { data });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
router.post('/apply', upload_1.uploadResume.single('resume'), async (req, res) => {
    try {
        const { full_name, email, phone, position, experience, linkedin, portfolio, cover_letter } = req.body;
        if (!full_name || !email || !position || !experience) {
            return res.status(400).json({ success: false, message: 'Missing required fields' });
        }
        const file = req.file;
        if (!file) {
            return res.status(400).json({ success: false, message: 'Resume file is required' });
        }
        const [id] = await database_1.db('career_applications').insert({
            full_name,
            email,
            phone: phone || null,
            position,
            experience,
            linkedin: linkedin || null,
            portfolio: portfolio || null,
            cover_letter: cover_letter || null,
            resume_path: file.path,
            resume_original_name: file.originalname,
            resume_size: file.size,
            resume_mime_type: file.mimetype,
            status: 'unread',
            created_at: database_1.db.fn.now(),
            updated_at: database_1.db.fn.now(),
        });
        try {
            const settings = await site_settings_1.getSettingsMap([
                'company_name',
                'career_notification_emails',
                'career_from_email',
                'career_from_name',
                'career_auto_reply_enabled',
                'career_auto_reply_subject',
                'career_auto_reply_message',
            ]);
            const companyName = settings.company_name || 'Softech Inc';
            const notificationEmails = site_settings_1.splitEmailList(settings.career_notification_emails);
            const fromEmail = settings.career_from_email || undefined;
            const fromName = settings.career_from_name || `${companyName} Careers`;
            if (notificationEmails.length > 0) {
                await mailer_1.sendMail({
                    to: notificationEmails,
                    fromEmail,
                    fromName,
                    subject: `New application for ${position}`,
                    replyTo: email,
                    html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111827;">
              <h2 style="margin-bottom: 12px;">New application received</h2>
              <p><strong>Name:</strong> ${full_name}</p>
              <p><strong>Email:</strong> ${email}</p>
              <p><strong>Phone:</strong> ${phone || 'N/A'}</p>
              <p><strong>Position:</strong> ${position}</p>
              <p><strong>Experience:</strong> ${experience}</p>
              <p><strong>LinkedIn:</strong> ${linkedin || 'N/A'}</p>
              <p><strong>Portfolio:</strong> ${portfolio || 'N/A'}</p>
              <p><strong>Resume:</strong> ${file.originalname}</p>
              ${cover_letter ? `<p><strong>Cover Letter:</strong></p><div style="padding: 12px; border: 1px solid #e5e7eb; border-radius: 8px; white-space: pre-wrap;">${cover_letter}</div>` : ''}
            </div>
          `,
                    text: [
                        'New application received',
                        `Name: ${full_name}`,
                        `Email: ${email}`,
                        `Phone: ${phone || 'N/A'}`,
                        `Position: ${position}`,
                        `Experience: ${experience}`,
                        `LinkedIn: ${linkedin || 'N/A'}`,
                        `Portfolio: ${portfolio || 'N/A'}`,
                        `Resume: ${file.originalname}`,
                        cover_letter ? `Cover Letter:\n${cover_letter}` : '',
                    ].filter(Boolean).join('\n'),
                });
            }
            if (site_settings_1.toBoolean(settings.career_auto_reply_enabled, true)) {
                const subject = settings.career_auto_reply_subject || `Thank you for your application - ${companyName}`;
                const messageTemplate = settings.career_auto_reply_message || 'Dear {{name}},\n\nThank you for your application for the {{position}} role.\n\nBest regards,\n{{company}}';
                const messageText = site_settings_1.fillTemplate(messageTemplate, {
                    name: full_name,
                    position,
                    company: companyName,
                });
                await mailer_1.sendMail({
                    to: email,
                    fromEmail,
                    fromName,
                    subject,
                    html: `<div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111827; white-space: pre-wrap;">${messageText}</div>`,
                    text: messageText,
                });
            }
        }
        catch (mailError) {
            console.error('Career email notifications failed:', mailError);
        }
        return api_response_1.created(res, { data: { id }, message: 'Application submitted successfully' });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
module.exports = router;
