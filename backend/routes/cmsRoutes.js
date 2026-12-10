import { Router } from 'express';
import {
  adminCreateBlog,
  adminDeleteBlog,
  adminDeleteMessage,
  adminGetGlobalSettings,
  adminGetPages,
  adminListBlogs,
  adminListMessages,
  adminUpdateBlog,
  adminUpdateGlobalSettings,
  adminUpdateMessageStatus,
  adminUpdatePage,
  getPublicBlogBySlug,
  getPublicBlogs,
  getPublicBootstrap,
  submitContactMessage,
} from '../controllers/cmsController.js';
import {
  adminGetSeoFiles,
  adminUpdateSeoFiles,
  getPublicSitemapJson,
} from '../controllers/seoController.js';
import { requireAdmin } from '../middlewares/authMiddleware.js';
import { contactLimiter } from '../middlewares/rateLimiter.js';

export const publicCmsRouter = Router();
publicCmsRouter.get('/bootstrap', getPublicBootstrap);
publicCmsRouter.get('/sitemap-data', getPublicSitemapJson);
publicCmsRouter.get('/blogs', getPublicBlogs);
publicCmsRouter.get('/blogs/:slug', getPublicBlogBySlug);
publicCmsRouter.post('/contact', contactLimiter, submitContactMessage);

export const adminCmsRouter = Router();
adminCmsRouter.use(requireAdmin);
adminCmsRouter.get('/seo-files', adminGetSeoFiles);
adminCmsRouter.put('/seo-files', adminUpdateSeoFiles);
adminCmsRouter.get('/pages', adminGetPages);
adminCmsRouter.put('/pages/:pageKey', adminUpdatePage);
adminCmsRouter.get('/global', adminGetGlobalSettings);
adminCmsRouter.put('/global', adminUpdateGlobalSettings);
adminCmsRouter.get('/blogs', adminListBlogs);
adminCmsRouter.post('/blogs', adminCreateBlog);
adminCmsRouter.put('/blogs/:id', adminUpdateBlog);
adminCmsRouter.delete('/blogs/:id', adminDeleteBlog);
adminCmsRouter.get('/messages', adminListMessages);
adminCmsRouter.patch('/messages/:id', adminUpdateMessageStatus);
adminCmsRouter.delete('/messages/:id', adminDeleteMessage);
