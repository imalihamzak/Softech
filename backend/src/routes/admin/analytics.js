const express_1 = require("express");
const database_1 = require("../../config/database");
const api_response_1 = require("../../utils/api-response");
const soft_delete_1 = require("../../utils/soft-delete");
const router = express_1.Router();
router.get('/dashboard', async (_req, res) => {
    try {
        const [totalServices, totalProjects, totalBlogs, totalTeam, totalContacts, totalApplications, unreadContacts, unreadApplications, publishedBlogs, featuredProjects,] = await Promise.all([
            soft_delete_1.withoutSoftDeleted(database_1.db('services')).count('* as count').first(),
            soft_delete_1.withoutSoftDeleted(database_1.db('projects')).count('* as count').first(),
            soft_delete_1.withoutSoftDeleted(database_1.db('blogs')).count('* as count').first(),
            soft_delete_1.withoutSoftDeleted(database_1.db('team_members')).count('* as count').first(),
            soft_delete_1.withoutSoftDeleted(database_1.db('contacts')).count('* as count').first(),
            soft_delete_1.withoutSoftDeleted(database_1.db('career_applications')).count('* as count').first(),
            soft_delete_1.withoutSoftDeleted(database_1.db('contacts').where('status', 'unread')).count('* as count').first(),
            soft_delete_1.withoutSoftDeleted(database_1.db('career_applications').where('status', 'unread')).count('* as count').first(),
            soft_delete_1.withoutSoftDeleted(database_1.db('blogs').where('status', 'published')).count('* as count').first(),
            soft_delete_1.withoutSoftDeleted(database_1.db('projects').where('is_featured', true)).count('* as count').first(),
        ]);
        const recentContacts = await soft_delete_1.withoutSoftDeleted(database_1.db('contacts'))
            .orderBy('created_at', 'desc')
            .limit(5);
        const recentApplications = await soft_delete_1.withoutSoftDeleted(database_1.db('career_applications'))
            .orderBy('created_at', 'desc')
            .limit(5);
        return api_response_1.success(res, {
            data: {
                counts: {
                    services: totalServices?.count || 0,
                    projects: totalProjects?.count || 0,
                    blogs: totalBlogs?.count || 0,
                    team_members: totalTeam?.count || 0,
                    contacts: totalContacts?.count || 0,
                    applications: totalApplications?.count || 0,
                },
                alerts: {
                    unread_contacts: unreadContacts?.count || 0,
                    unread_applications: unreadApplications?.count || 0,
                },
                highlights: {
                    published_blogs: publishedBlogs?.count || 0,
                    featured_projects: featuredProjects?.count || 0,
                },
                recent_contacts: recentContacts,
                recent_applications: recentApplications,
            },
        });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
module.exports = router;
